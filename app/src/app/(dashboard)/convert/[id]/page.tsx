import { Metadata } from "next";
import { ConversionStatus } from "@/features/converter/components/ConversionStatus";
import AppLayout from "@/app/(dashboard)/layout";

export const metadata: Metadata = {
  title: "Converting... | YTConvert",
};

export default async function ConvertPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AppLayout>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-14rem)]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px] -z-10 pointer-events-none" />
        <ConversionStatus id={id} />
      </div>
    </AppLayout>
  );
}
