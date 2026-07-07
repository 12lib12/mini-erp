import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../../lib/auth';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel: Gradient Hero ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-golden items-center justify-center relative overflow-hidden">
        {/* Decorative background blobs */}
        <div className="absolute inset-0">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-[#0A3545]/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />
        </div>

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative z-10 text-white text-center px-12">
          <div className="w-28 h-28 bg-white/15 backdrop-blur-md rounded-2xl mx-auto mb-8 flex items-center justify-center shadow-lg shadow-black/5 border border-white/20">
            <span className="text-5xl">🌅</span>
          </div>
          <h1 className="text-5xl mb-4 tracking-tight">
            ERP{" "}
            <span className="text-[#0A3545]">Mini</span>
          </h1>
          <p className="text-white/85 text-lg leading-relaxed max-w-sm mx-auto">
            Enterprise Resource Planning System
          </p>
          <div className="mt-10 flex gap-3 justify-center">
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-5 py-2.5 text-sm border border-white/20">
              <Sparkles size={16} />
              <span>Secure</span>
            </div>
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-5 py-2.5 text-sm border border-white/20">
              <Sparkles size={16} />
              <span>Fast</span>
            </div>
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-5 py-2.5 text-sm border border-white/20">
              <Sparkles size={16} />
              <span>Reliable</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Panel: Login Form ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#F8FDFF] px-6 relative">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#70E1F5]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#FFD194]/10 rounded-full blur-3xl" />

        <div className="w-full max-w-md relative z-10">
          <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 p-8 border border-gray-100">
            {/* Mobile logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="w-20 h-20 bg-golden rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-md">
                <span className="text-3xl">🌅</span>
              </div>
              <h2 className="text-2xl tracking-tight text-[#0B2E3B]">
                ERP <span className="text-[#0B8CA0]">Mini</span>
              </h2>
            </div>

            {/* Desktop greeting */}
            <div className="hidden lg:block text-center mb-8">
              <h2 className="text-2xl text-[#0B2E3B] tracking-tight mb-1">
                Welcome{" "}
                <span className="text-golden">Back</span>
              </h2>
              <p className="text-muted-foreground text-sm">
                Sign in to access your dashboard
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="username" className="block text-sm mb-2 text-[#0B2E3B] font-medium">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/50 focus:border-[#70E1F5] transition-all bg-gray-50 hover:bg-white"
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm mb-2 text-[#0B2E3B] font-medium">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/50 focus:border-[#70E1F5] transition-all bg-gray-50 hover:bg-white"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0B8CA0] transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-golden text-[#0A3545] py-3 rounded-xl hover:opacity-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold shadow-md shadow-[#70E1F5]/20"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>

          <p className="text-center text-muted-foreground text-sm mt-6">
            © 2024 ERP Mini · All rights reserved
          </p>
        </div>
      </div>
    </div>
  );
}
