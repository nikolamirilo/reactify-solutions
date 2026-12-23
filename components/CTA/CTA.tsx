"use client";
import { motion } from "framer-motion";
import { FaRegCalendarAlt } from "react-icons/fa";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import Magnet from "../react-bits/Magnet";
import ClickSpark from "../react-bits/ClickSpark";
import { useBooking } from "../Booking/BookingProvider";

const CTA = () => {
    const openBooking = useBooking();

    return (
        <section id="book" className="mb-16 overflow-hidden">
            <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="container">
                <div className="relative overflow-hidden rounded-3xl border border-darkBorder bg-darkSurface/60 px-6 py-10 backdrop-blur-sm sm:px-10 sm:py-14 lg:grid lg:grid-cols-[32%,68%] lg:items-center lg:gap-12">
                    <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primaryColor/10 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-accentGreen/10 blur-3xl pointer-events-none" />

                    <div className="relative max-w-[17.5rem] mx-auto lg:mx-0 lg:max-w-[37.5rem]">
                        <DotLottieReact
                            src="/animations/launch.lottie"
                            loop
                            autoplay
                        />
                    </div>

                    <div className="relative mt-6 lg:mt-0">
                        <div className="inline-flex items-center gap-2 rounded-full border border-darkBorder bg-darkSurface/80 px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-textSecondary">
                            <span className="h-1.5 w-1.5 rounded-full bg-primaryColor shadow-[0_0_8px_rgba(0,212,200,0.8)]" />
                            ready when you are
                        </div>
                        <h2 className="font-display mt-4 mb-4 text-center lg:text-left text-3xl md:text-[2.5rem] leading-[1.08] font-semibold text-white max-w-[37.5rem] mx-auto lg:mx-0">
                            Want to build something amazing?{" "}
                            <span className="text-gradient-accent">Let&apos;s bring it to life.</span>
                        </h2>
                        <p className="mb-8 text-center lg:text-left text-textSecondary md:text-lg max-w-[37.5rem] mx-auto lg:mx-0">
                            At Reactify Solutions, we turn your ideas into exceptional
                            applications. From concept to deployment, we are here to make your
                            vision a reality.
                        </p>
                        <div className="flex justify-center lg:justify-start">
                            <Magnet padding={80} magnetStrength={3}>
                                <ClickSpark
                                    sparkColor="#00d4c8"
                                    sparkCount={12}
                                    sparkRadius={28}
                                    sparkSize={6}
                                >
                                    <button
                                        type="button"
                                        onClick={() => openBooking()}
                                        className="inline-flex items-center gap-2 rounded-xl bg-primaryColor px-8 py-4 text-lg font-semibold text-accentContrast shadow-glowSoft transition-all duration-300 ease-in-out hover:bg-primaryDark hover:shadow-glow"
                                    >
                                        <FaRegCalendarAlt />
                                        Pick a time to talk
                                    </button>
                                </ClickSpark>
                            </Magnet>
                        </div>
                    </div>
                </div>
            </motion.div>
        </section>
    );
};

export default CTA;