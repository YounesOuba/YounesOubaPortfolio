import { useReveal } from "../hooks/useReveal";
import Cursor from "../components/Cursor";
import Nav from "../components/Nav";
import Hero from "../components/Hero";
import Marquee from "../components/Marquee";
import About from "../components/About";
import Skills from "../components/Skills";
import Work from "../components/Work";
import Quote from "../components/Quote";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

export default function Home() {
    useReveal();

    return (
        <>
            <Cursor />
            <Nav />
            <Hero />
            <Marquee />
            <About />
            <Skills />
            <Work />
            <Quote />
            <Contact />
            <Footer />
        </>
    );
}
