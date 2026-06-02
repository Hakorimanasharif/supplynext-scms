import icons from './Icons';

export default function Header({ setSidebarOpen }) {
  const username = localStorage.getItem('username') || 'User';

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-4 md:px-6 py-3 flex items-center justify-between">
      <button className="md:hidden p-1.5 rounded-lg hover:bg-gray-100" onClick={() => setSidebarOpen(true)}>
        {icons.menu('w-6 h-6 text-gray-700')}
      </button>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center text-sm font-bold">
          {username.charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-medium text-gray-700">{username}</span>
      </div>
    </header>
  );
}
