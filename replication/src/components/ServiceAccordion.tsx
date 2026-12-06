"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { services as servicesType } from "@/data/content";
import Reveal from "./Reveal";

type Service = (typeof servicesType)[number];

export default function ServiceAccordion({ items }: { items: Service[] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="mt-10 md:mt-16 border-t border-line">
      {items.map((service, index) => {
        const isOpen = openIndex === index;
        return (
          <Reveal key={service.name} delay={index * 0.05}>
            <div className="border-b border-line">
              <button
                className="w-full flex items-center justify-between py-6 md:py-7 text-left"
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span className="font-black uppercase text-2xl md:text-4xl tracking-tight">
                  {service.name}
                </span>
                <span className="h-9 w-9 md:h-11 md:w-11 shrink-0 rounded-full border border-ink/30 flex items-center justify-center text-lg">
                  {isOpen ? "–" : "+"}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-8 md:pb-10 flex flex-col md:flex-row gap-6 md:gap-10">
                      <div className="relative w-full md:w-64 aspect-[4/3] md:aspect-square shrink-0 rounded-[6px] overflow-hidden bg-mist">
                        <Image
                          src={service.image}
                          alt={service.name}
                          fill
                          sizes="256px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-muted max-w-md">
                          {service.description}
                        </p>
                        <div className="flex flex-wrap gap-3 mt-6">
                          {service.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-4 py-2 rounded-full bg-mist text-sm text-ink/80"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
