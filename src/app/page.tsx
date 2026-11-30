import SmoothScroll from "@/components/SmoothScroll";
import CameraScroll from "@/components/CameraScroll";
import TempSection from "@/components/TempSection";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <main>
        <CameraScroll />
        <TempSection />
      </main>
    </>
  );
}
