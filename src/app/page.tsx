import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import CameraScroll from "@/components/CameraScroll";
import Services from "@/components/Services";
import About from "@/components/About";
import Packages from "@/components/Packages";
import Testimonials from "@/components/Testimonials";
import References from "@/components/References";
import Footer from "@/components/Footer";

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
        <References />
      </main>
      <Footer />
    </>
  );
}
