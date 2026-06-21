import { HeartPulse } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-blue-50 bg-white py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2 text-blue-700">
            <HeartPulse size={24} />
            <span className="text-xl font-bold tracking-tight">Docly</span>
          </div>
          
          <div className="flex flex-col items-center gap-2 md:items-end">
            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} Docly Health. All rights reserved.
            </p>
            <p className="text-xs font-medium text-slate-400">
              Developed by <span className="text-blue-600 font-bold">Ayshath Sana</span>
            </p>
          </div>
        </div>
        
        <div className="mt-8 border-t border-slate-50 pt-8 text-center">
          <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Contact Support</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
