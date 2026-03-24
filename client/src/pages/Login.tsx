import { Button } from "@/components/ui/button";
import { IMAGES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import { Link } from "wouter";
import { useState } from "react";
import { LogIn, Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function Login() {
  const { t, language } = useTranslation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isVi = language === "vi";

  const labels = {
    title: isVi ? "Đăng nhập" : "Sign In",
    subtitle: isVi ? "Chào mừng trở lại! Đăng nhập vào tài khoản của bạn." : "Welcome back! Sign in to your account.",
    button: isVi ? "Đăng nhập" : "Sign In",
  };

  const fieldLabels = {
    username: isVi ? "Tên đăng nhập" : "Username",
    password: isVi ? "Mật khẩu" : "Password",
    backHome: isVi ? "Trang chủ" : "Home",
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || (isVi ? "Đã xảy ra lỗi" : "Something went wrong"));
        return;
      }

      // Success — reload to pick up the session cookie
      window.location.href = "/";
    } catch {
      setError(isVi ? "Không thể kết nối đến máy chủ" : "Could not connect to server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDF6E3] via-white to-[#FDF6E3] flex flex-col">
      {/* Top bar */}
      <div className="p-4">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-[#8B1A1A] transition-colors">
          <ArrowLeft className="h-4 w-4" />
          {fieldLabels.backHome}
        </Link>
      </div>

      {/* Centered card */}
      <div className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/">
              <img src={IMAGES.logo} alt="VISA Adelaide" className="h-16 w-16 mx-auto mb-3 object-contain" />
            </Link>
            <h1 className="text-2xl font-bold text-[#8B1A1A]">VISA Adelaide</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Vietnamese International Students of Adelaide
            </p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-xl shadow-lg border border-border p-8">
            <h2 className="text-xl font-bold text-foreground mb-1">{labels.title}</h2>
            <p className="text-sm text-muted-foreground mb-6">{labels.subtitle}</p>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  {fieldLabels.username}
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#8B1A1A]/30 focus:border-[#8B1A1A] transition-colors"
                  placeholder={isVi ? "tên đăng nhập" : "username"}
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  {fieldLabels.password}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full px-3 py-2.5 pr-10 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#8B1A1A]/30 focus:border-[#8B1A1A] transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#8B1A1A] hover:bg-[#6B1414] text-white py-2.5 gap-2"
              >
                <LogIn className="h-4 w-4" />
                {loading ? (isVi ? "Đang xử lý..." : "Processing...") : labels.button}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
