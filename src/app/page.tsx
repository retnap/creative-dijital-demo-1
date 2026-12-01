import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import CameraScroll from "@/components/CameraScroll";
import Services from "@/components/Services";
import About from "@/components/About";
import Packages from "@/components/Packages";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main>
        <CameraScroll />
        <Services />
        <About />
        <Packages />
        <Testimonials />
      </main>
    </>
  );
}
