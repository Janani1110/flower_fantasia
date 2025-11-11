import { auth } from "$lib/firebase";
import { error, json, type RequestHandler } from "@sveltejs/kit";

export const POST: RequestHandler = async ({ cookies, request }) => {
  const { idToken } = await request.json();
  // try {
  //   const expiresIn = 60 * 60 * 24 * 5 * 1000;
  //   const sessionCookie = await auth.createSessionCookie(idToken, {
  //     expiresIn,
  //   });
  //   cookies.set("session", sessionCookie, { path: "/", maxAge: expiresIn });
  // } catch (e) {
  //   console.log(e);
  // }
  return json({ status: "success" });
};
