export function isLocal(headers: Pick<Headers, "get">) {
  const host = headers.get("host") ?? "";
  const peer = headers.get("x-forwarded-for");
  return process.env.NODE_ENV === "development" &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) &&
    (!peer || ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(peer));
}
