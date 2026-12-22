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
import ScrollStatement from "./components/ScrollStatement";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <SpotlightTracker />
      <Header />
      <main>
        <Hero />
        <ScrollStatement
          eyebrow="How I work"
          text="I care about the parts people never see: clean data models, APIs that hold up, and screens that feel quick the moment you tap them."
          highlight={["data", "APIs", "screens"]}
        />
        <About />
        <Experience />
        <ScrollStatement
          text="Seven projects. Two podiums. One person writing both the backend and the screen."
          highlight={["Seven", "Two", "One"]}
        />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
