import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Paths, File, Directory } from "expo-file-system";
import { lightColors } from "@/constants/theme";
import { formatMoney } from "@/lib/utils/format";
import type { ContributionAllocation } from "@/lib/utils/contributionAllocation";

interface ReceiptData {
  id: string;
  /** The month the money is for, such as "November 2026". */
  title: string;
  date: string;
  amount: number;
  /** As shown on the receipt, such as "Verified". */
  status: string;
  /** The server's split. Left off the receipt when there is none. */
  allocation?: ContributionAllocation;
}

// Printed on paper, so always in the light colours.
const c = lightColors;

const STATUS_COLORS: Record<string, { fill: string; text: string }> = {
  Verified: { fill: c.kolaTint, text: c.kolaText },
  Pending: { fill: c.ochreTint, text: c.ochreText },
  Failed: { fill: c.terracottaTint, text: c.terracottaText },
};

const FUNDS: { key: keyof ContributionAllocation; label: string; color: string }[] = [
  { key: "shares", label: "Shares", color: c.primary },
  { key: "social", label: "Social", color: c.terracotta },
  { key: "savings", label: "Savings", color: c.kola },
  { key: "deposit", label: "Deposit", color: c.ochre },
];

/** The woven stripe: colour and width of each band. */
const KENTE: [string, number][] = [
  [c.ochre, 3],
  [c.kenteDark, 1],
  [c.kola, 2],
  [c.kenteDark, 1],
  [c.terracotta, 3],
  [c.kenteDark, 1],
  [c.primary, 2],
  [c.kenteDark, 1],
  [c.ochre, 3],
];

const row = (label: string, value: string) =>
  `<div class="row"><span class="label">${label}</span><span class="value">${value}</span></div>`;

export const generateReceiptHTML = (receipt: ReceiptData): string => {
  const { allocation } = receipt;
  const status = STATUS_COLORS[receipt.status] ?? { fill: c.surfaceSunken, text: c.inkSoft };
  const total = allocation ? FUNDS.reduce((sum, fund) => sum + allocation[fund.key], 0) : 0;
  const percent = (part: number) => (total > 0 ? (part / total) * 100 : 0).toFixed(1);

  return /* html */ `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Plus+Jakarta+Sans:wght@800&display=swap');

          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Inter', sans-serif; padding: 40px; color: ${c.ink}; }
          .receipt { max-width: 600px; margin: 0 auto; border: 1px solid ${c.line}; border-radius: 24px; overflow: hidden; background: ${c.surface}; }
          .kente { display: flex; height: 12px; }
          .header { padding: 28px 30px; background: ${c.primary}; color: ${c.onPrimary}; text-align: center; }
          .name, .money { font-family: 'Plus Jakarta Sans', sans-serif; }
          .name { font-size: 28px; font-weight: 800; letter-spacing: 2px; }
          .sub { margin-top: 4px; font-size: 14px; color: ${c.onPrimaryMuted}; }
          .amount { padding: 32px 30px; text-align: center; border-bottom: 2px dashed ${c.line}; }
          .for { font-size: 14px; color: ${c.muted}; }
          .money { margin: 8px 0 14px; font-size: 44px; font-weight: 800; letter-spacing: -1px; }
          .badge { display: inline-block; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; text-transform: uppercase; background: ${status.fill}; color: ${status.text}; }
          .section { padding: 20px 30px; }
          .row { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid ${c.divider}; font-size: 14px; }
          .label { color: ${c.muted}; }
          .value { font-weight: 700; text-align: right; }
          .title { padding-top: 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; color: ${c.muted}; }
          .dot { display: inline-block; width: 10px; height: 10px; margin-right: 8px; border-radius: 3px; }
          .percent { margin-left: 8px; color: ${c.muted}; font-weight: 400; }
          .total { border-bottom: 0; font-size: 16px; font-weight: 700; }
          .footer { padding: 18px 30px; text-align: center; font-size: 12px; color: ${c.muted}; background: ${c.surfaceSunken}; }
        </style>
      </head>
      <body>
        <div class="receipt">
          <div class="kente">
            ${KENTE.map(([color, width]) => `<span style="flex: ${width}; background: ${color}"></span>`).join("")}
          </div>
          <div class="header">
            <div class="name">DOMICOOP</div>
            <div class="sub">Official receipt</div>
          </div>
          <div class="amount">
            <div class="for">${receipt.title} contribution</div>
            <div class="money">${formatMoney(receipt.amount)}</div>
            <span class="badge">${receipt.status}</span>
          </div>
          <div class="section">
            ${row("Transaction ID", receipt.id)}
            ${row("Date", receipt.date)}
            ${row("Type", "Contribution")}
            ${
              allocation
                ? `
            <div style="height: 16px"></div>
            <div class="title">Shared into</div>
            ${FUNDS.map((fund) =>
              row(
                `<span class="dot" style="background: ${fund.color}"></span>${fund.label}`,
                `${formatMoney(allocation[fund.key])}<span class="percent">${percent(allocation[fund.key])}%</span>`,
              ),
            ).join("")}
            <div class="row total"><span>Total credited</span><span>${formatMoney(total)}</span></div>
            `
                : ""
            }
          </div>
          <div class="footer">Thank you for saving with us. This receipt was made by the DOMICOOP app.</div>
        </div>
      </body>
    </html>
  `;
};

export const generateReceipt = async (receipt: ReceiptData): Promise<string> => {
  try {
    const html = generateReceiptHTML(receipt);

    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    if (!uri) {
      throw new Error("Failed to generate PDF - no URI returned");
    }

    if (!Paths.document) {
      return uri;
    }

    const receiptName = `DOMICOOP-Receipt-${receipt.id}.pdf`;
    const sourceFile = new File(uri);

    if (!sourceFile.exists) {
      return uri;
    }

    const destinationFile = new File(Paths.document, receiptName);

    try {
      if (destinationFile.exists) {
        destinationFile.delete();
      }
      await sourceFile.copy(destinationFile);
      return destinationFile.uri;
    } catch {
      return uri;
    }
  } catch (error) {
    console.error("Error generating receipt:", error);
    throw new Error("Failed to generate receipt: " + (error as Error).message);
  }
};

export const shareReceipt = async (receiptUri: string) => {
  try {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(receiptUri, {
        mimeType: "application/pdf",
        dialogTitle: "Share Receipt",
        UTI: "com.adobe.pdf",
      });
    } else {
      throw new Error("Sharing is not available on this device");
    }
  } catch (error) {
    console.error("Error sharing receipt:", error);
    throw error;
  }
};

export const downloadReceipt = async (receipt: ReceiptData): Promise<string> => {
  const generatedUri = await generateReceipt(receipt);

  try {
    const savedDir = await Directory.pickDirectoryAsync();

    if (!savedDir) {
      return generatedUri;
    }

    const receiptName = `DOMICOOP-Receipt-${receipt.id}.pdf`;

    const destinationFile = savedDir.createFile(receiptName, "application/pdf");

    const sourceFile = new File(generatedUri);

    if (!sourceFile.exists) {
      throw new Error("Generated file does not exist");
    }

    const sourceContent = await sourceFile.bytes();
    destinationFile.write(sourceContent);

    return destinationFile.uri;
  } catch (error) {
    console.error("Error saving to external directory:", error);
    return generatedUri;
  }
};
