import Link from "next/link";

export default function LegalBar() {
  return (
    <div className="bg-white border-t border-gray-200 py-6">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm font-medium text-[#1F447B]">
            &copy; {new Date().getFullYear()} Global American LLC. All rights
            reserved.
          </p>
          <div className="flex space-x-6">
            <Link
              href="/privacy"
              className="text-sm font-medium text-[#1F447B] hover:text-[#EB993C] transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-sm font-medium text-[#1F447B] hover:text-[#EB993C] transition-colors"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/cookies"
              className="text-sm font-medium text-[#1F447B] hover:text-[#EB993C] transition-colors"
            >
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
