import { Users } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 gradient-bg flex flex-col items-center justify-center z-50">
      <div className="text-center fade-in">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-lg">
          <Users className="text-primary text-3xl w-12 h-12" />
        </div>
        <h1 className="text-white text-2xl font-bold mb-4">Banco de Talentos Locales</h1>
        <div className="flex space-x-2 justify-center">
          <div className="w-3 h-3 bg-white rounded-full pulse-animation"></div>
          <div className="w-3 h-3 bg-white rounded-full pulse-animation" style={{animationDelay: '0.2s'}}></div>
          <div className="w-3 h-3 bg-white rounded-full pulse-animation" style={{animationDelay: '0.4s'}}></div>
        </div>
      </div>
    </div>
  );
}
