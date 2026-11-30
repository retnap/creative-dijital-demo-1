import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import CameraScroll from "@/components/CameraScroll";
import Services from "@/components/Services";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main>
        <CameraScroll />
        <Services />
      </main>
    </>
  );
}
