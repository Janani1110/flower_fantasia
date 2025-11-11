export const load = ({ url }) => {
  const returnTo = url.searchParams.get("returnTo") || "/";
  return { returnTo: returnTo };
};
