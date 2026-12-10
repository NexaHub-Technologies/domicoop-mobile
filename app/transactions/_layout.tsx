import { StackLayout, WithPaystack } from "@/components/common/StackLayout";

export default function TransactionsLayout() {
  return (
    <WithPaystack>
      <StackLayout />
    </WithPaystack>
  );
}
