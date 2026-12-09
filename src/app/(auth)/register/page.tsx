"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/shared/lib/supabase/client";
import { signupErrorMessage } from "@/features/auth/lib/signup-error";
import { AuthField, Spinner } from "@/features/auth/components/auth-field";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPasswordError(false);
    setMessage("");
    if (password.length < 6) {
      setError("パスワードは6文字以上にしてください。");
      setPasswordError(true);
      passwordRef.current?.focus();
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setError(signupErrorMessage(error));
      setLoading(false);
      emailRef.current?.focus();
      return;
    }
    // メール確認が無効ならセッションが張られるのでそのまま遷移
    if (data.session) {
      router.push("/");
      router.refresh();
      return;
    }
    setMessage("確認メールを送信しました。メール内のリンクから認証後にログインしてください。");
    setLoading(false);
  };

  return (
    <div className="rounded-2xl bg-card p-7 shadow-2xl">
      <h1 className="mb-1 text-center text-xl font-extrabold text-slate-100">新規登録</h1>
      <p className="mb-6 text-center text-xs text-subtle">アカウントを作成して学習を始める</p>

      <form onSubmit={onSubmit} className="space-y-3">
        <AuthField
          name="email"
          label="メールアドレス"
          type="email"
          required
          autoComplete="email"
          spellCheck={false}
          autoCapitalize="none"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          invalid={!!error && !passwordError}
          errorId="form-error"
          inputRef={emailRef}
        />
        <AuthField
          name="password"
          label="パスワード"
          help="6文字以上"
          type="password"
          required
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          invalid={passwordError}
          errorId="form-error"
          inputRef={passwordRef}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 py-3 text-sm font-bold text-white disabled:opacity-50"
        >
          {loading && <Spinner />}
          {loading ? "登録中…" : "登録"}
        </button>
        <div id="form-error" role="alert" className="min-h-10 text-xs text-red-400 text-pretty">
          {error}
        </div>
        <div role="status" className="text-xs text-emerald-300 text-pretty">
          {message}
        </div>
      </form>

      <p className="mt-2 text-center text-xs text-subtle">
        すでにアカウントがある？{" "}
        <Link href="/login" className="-my-3.5 inline-block py-3.5 font-bold text-primary2">
          ログイン
        </Link>
      </p>
    </div>
  );
}
