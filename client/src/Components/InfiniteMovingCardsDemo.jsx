import React from "react";
import { InfiniteMovingCards } from "../Home/InfiniteMovingCards";
import bulletJournal from "../assets/images/carousel-img/pic1.png"; 
import lessonpana from "../assets/images/carousel-img/pic2.png";
import doc from "../assets/images/carousel-img/pic3.png"

export function InfiniteMovingCardsDemo() {
  return (
    <div className="h-[40rem] w-full rounded-md flex flex-col antialiased   items-center justify-start relative overflow-hidden">
        <InfiniteMovingCards items={testimonials} direction="right" speed="slow" />
    </div>
  );
}

const testimonials = [
  {
    title: "A Tale of Two Cities",
    image: bulletJournal,
  },
  {
    title: "Hamlet",
    image: lessonpana,
  },
  {
    title: "A Dream Within a Dream",
    image: doc,
  },
  {
    title: "Pride and Prejudice",
    image: "/assets/images/carousel-img/Documents-amico.jpg",
  },
  {
    title: "Moby-Dick",
    image: "/assets/images/carousel-img/melville.jpg",
  },
];
