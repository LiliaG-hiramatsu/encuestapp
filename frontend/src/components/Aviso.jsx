export default function Aviso({ children }) {
  if (!children) return null;
  return <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">{children}</p>;
}
