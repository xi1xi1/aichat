import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/chat');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="text-center space-y-16 max-w-2xl w-full">
        <h1 className="text-6xl font-bold text-slate-800 tracking-tight">
          AI 脑筋急转弯
        </h1>

        <button
          onClick={handleStart}
          className="px-20 py-6 bg-white text-slate-800 text-2xl font-medium rounded-2xl border-4 border-slate-800 hover:bg-slate-800 hover:text-white transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          开始游戏
        </button>
      </div>
    </div>
  );
}
