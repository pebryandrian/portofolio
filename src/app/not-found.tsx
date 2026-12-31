import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found">
      <div>
        <p className="code">404</p>
        <p className="sub">
          Halaman ini hilang di luar angkasa.
        </p>
        <Link className="btn" href="/">
          KEMBALI KE BERANDA
        </Link>
      </div>
    </div>
  );
}
