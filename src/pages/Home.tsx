import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "../components/Toast";

const AUTH_KEY = "truthlens_user_v1";
export default function Home() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      const msg = "Email and password are required.";
      setError(msg);
      toast(msg, "error");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      const msg = "Please enter your full name to sign up.";
      setError(msg);
      toast(msg, "error");
      return;
    }

    const user = {
      name: mode === "signup" ? name.trim() : email.split("@")[0],
      email: email.trim(),
      signedInAt: new Date().toISOString(),
    };

    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    toast(
      mode === "signin" ? `Signed in as ${user.name}` : `Account created for ${user.name}`,
      "success"
    );
    navigate("/AiVsReal");
  }

 
return (
    <div className="max-w-md mx-auto py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-500/20 rounded-full px-4 py-1 text-indigo-400 text-xs font-medium">
          TruthLens · OpenCLIP ViT-B-32
        </div>
        <h1 className="text-3xl font-bold text-white">
          {mode === "signin" ? "Sign In" : "Create Account"}
        </h1>
        <p className="text-sm text-gray-400">
          Access AI vs Real image check, dashboard stats, and local scan history.
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-sm text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-300 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-700/40 rounded-xl text-red-300 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors text-white font-medium py-2.5 rounded-xl text-sm"
          >
            {mode === "signin" ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div className="text-center text-xs text-gray-400 border-t border-gray-800 pt-4">
          {mode === "signin" ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode("signup");
              }}
              className="text-indigo-400 hover:underline"
            >
              Need an account? Sign up
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode("signin");
              }}
              className="text-indigo-400 hover:underline"
            >
              Already have an account? Sign in
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-6 justify-center text-sm text-gray-500">
        <Link to="/AiVsReal" className="hover:text-gray-300 transition-colors">AI vs Real image check</Link>
        <Link to="/dashboard" className="hover:text-gray-300 transition-colors">Dashboard</Link>
        <Link to="/about" className="hover:text-gray-300 transition-colors">About</Link>
      </div>
    </div>
  );
}