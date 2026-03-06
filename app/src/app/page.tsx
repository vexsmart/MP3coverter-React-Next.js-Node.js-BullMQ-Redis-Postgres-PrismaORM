import { ConverterForm } from "@/features/converter/components/ConverterForm";
import AppLayout from "./(dashboard)/layout";

export default function HomePage() {
  return (
    <AppLayout>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-14rem)] py-12">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px] -z-10 pointer-events-none" />
        <ConverterForm />

        <div className="mt-20 max-w-prose mx-auto text-center px-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <h2 className="text-2xl font-semibold mb-4 text-text-primary leading-[1.2]">Why Use YTConvert?</h2>
          <div className="grid sm:grid-cols-3 gap-8 text-text-secondary leading-[1.5]">
            <div>
              <h3 className="font-medium text-lg mb-2 text-text-primary">High Quality</h3>
              <p className="text-sm">Download MP3s up to 320kbps and MP4 videos up to 1080p resolution.</p>
            </div>
            <div>
              <h3 className="font-medium text-lg mb-2 text-text-primary">Playlists & Batch</h3>
              <p className="text-sm">Paste a full playlist URL to download multiple videos automatically.</p>
            </div>
            <div>
              <h3 className="font-medium text-lg mb-2 text-text-primary">Audio Trimming</h3>
              <p className="text-sm">Cut exactly the snippet you need using our built-in visual waveform trimmer.</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
