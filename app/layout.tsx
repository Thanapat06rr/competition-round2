import "./style.css";
export const metadata = { title: "ParcelScope | วิเคราะห์การจัดส่ง" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <State>{children}</State>
      </body>
    </html>
  );
}
import State from "./state";
