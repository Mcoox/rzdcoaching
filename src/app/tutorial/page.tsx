import Link from "next/link";
import { PageHeader, Card, Button } from "@/components/ui";
import { Download, Play } from "lucide-react";

export const metadata = {
  title: "Video Tutorial | RZD Coaching ERP",
  description: "Watch the RZD Coaching ERP video tutorial",
};

export default function TutorialPage() {
  return (
    <div>
      <PageHeader
        title="Video Tutorial"
        description="Learn how to use the RZD Coaching ERP system"
        action={
          <a href="/rzd-coaching-erp-tutorial.mp4" download>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Download MP4
            </Button>
          </a>
        }
      />

      <Card className="overflow-hidden">
        <video
          controls
          className="w-full bg-black"
          poster="/next.svg"
          preload="metadata"
        >
          <source src="/rzd-coaching-erp-tutorial.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </Card>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <Play className="h-5 w-5 text-[#1a2744]" />
            <h2 className="font-semibold text-gray-900">What&apos;s covered</h2>
          </div>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>Dashboard — revenue, upcoming bookings, lead pipeline</li>
            <li>Leads — CRM pipeline and status tracking</li>
            <li>Customers — client relationship management</li>
            <li>Bookings — session scheduling and reminders</li>
            <li>Sales — coaching and training transactions</li>
            <li>Billing — invoicing and payment tracking</li>
            <li>Inventory — products and low-stock alerts</li>
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Direct download</h2>
          <p className="text-sm text-gray-600 mb-4">
            If the player doesn&apos;t work, use the direct link below to download
            the MP4 file (~4.8 MB).
          </p>
          <a
            href="/rzd-coaching-erp-tutorial.mp4"
            download="rzd-coaching-erp-tutorial.mp4"
            className="text-sm text-[#1a2744] hover:underline break-all"
          >
            /rzd-coaching-erp-tutorial.mp4
          </a>
          <div className="mt-4">
            <Link href="/" className="text-sm text-[#c9a227] hover:underline font-medium">
              ← Back to Dashboard
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
