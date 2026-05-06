// /signup is the same flow as /login (magic link auto-creates account)
import { redirect } from "next/navigation";

export default function Signup() {
  redirect("/login");
}
