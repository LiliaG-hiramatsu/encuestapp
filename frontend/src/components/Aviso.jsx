export default function Aviso({ children }) {
  if (!children) return null;
  return <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-red-800">{children}</p>;
}
