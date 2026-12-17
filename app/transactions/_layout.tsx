import { StackLayout, WithPaystack } from "@/components/ui";

export default function TransactionsLayout() {
  return (
    <WithPaystack>
      <StackLayout />
    </WithPaystack>
  );
}
