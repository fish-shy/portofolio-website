import Header from "./components/Header";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import About from "./components/About";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import SpotlightTracker from "./components/SpotlightTracker";
import ScrollProgress from "./components/ScrollProgress";
import HowIWork from "./components/HowIWork";
import SideDeck from "./components/SideDeck";
import Marquee from "./components/Marquee";
import Cursor from "./components/Cursor";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Cursor />
      <SpotlightTracker />
      <Header />
      <main>
        <Hero />
        <HowIWork />
        <About />
        <Experience />
        <Marquee />
        <Projects />
        <SideDeck>
          <Skills />
          <Contact />
        </SideDeck>
      </main>
      <Footer />
    </>
  );
}
