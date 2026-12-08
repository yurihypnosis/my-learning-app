type AuthErrorLike = { code?: string; status?: number; message?: string };

/** Supabase の登録エラーを、日本語＋次の行動つきの文言にする。英語の原文は画面に出さない。 */
export function signupErrorMessage(error: AuthErrorLike): string {
  switch (error.code) {
    case "user_already_exists":
    case "email_exists":
      return "このメールアドレスはすでに登録されています。ログイン画面からログインしてください。";
    case "weak_password":
      return "パスワードが推測されやすいため登録できません。別のパスワードにしてください。";
    case "email_address_invalid":
    case "validation_failed":
      return "メールアドレスの形式を確認してください。";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "短時間に登録が続いたため、一時的に制限されています。しばらく待ってからもう一度お試しください。";
    case "signup_disabled":
      return "現在、新規登録を受け付けていません。";
  }
  if (error.status === 429) {
    return "短時間に登録が続いたため、一時的に制限されています。しばらく待ってからもう一度お試しください。";
  }
  return "登録に失敗しました。時間をおいてもう一度お試しください。続く場合はメールアドレスを確認してください。";
}
