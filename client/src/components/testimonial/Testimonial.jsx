import { useEffect, useRef, useState } from "react";
import TestimonialCard from "./TestimonialCard";
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";

// Import Swiper styles
import "swiper/css";
import Section from "../global/Section";
import Container from "../global/Container";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { productApi } from "../../services/productApi";

const fallbackTestimonials = [
  {
    id: "fallback-1",
    comment:
      "Pellentesque eu nibh eget mauris congue mattis mattis nec tellus.",
    name: "Eleanor Pena",
    rating: 5,
  },
  {
    id: "fallback-2",
    comment:
      "Phasellus imperdiet elit eu magna dictum, bibendum cursus velit sodales.",
    name: "Robert Fox",
    rating: 5,
  },
  {
    id: "fallback-3",
    comment:
      "Donec sed neque eget mauris congue mattis mattis nec tellus.",
    name: "Jenny Wilson",
    rating: 5,
  },
];

const normalizeReviews = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.reviews)) return response.reviews;
  if (Array.isArray(response?.data?.reviews)) return response.data.reviews;
  return [];
};

const Testimonial = () => {
  const swiperRef = useRef(null);
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);

  useEffect(() => {
    let active = true;

    productApi
      .getAllReviews()
      .then((response) => {
        if (!active) return;
        const reviews = normalizeReviews(response);
        if (reviews.length) setTestimonials(reviews);
      })
      .catch((error) => {
        console.error("Unable to load testimonials:", error);
      });

    return () => {
      active = false;
    };
  }, []);
  return (
    <Section className="bg-gray_50 py-15 px-5 lg:px-0">
      <Container>
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-semibold text-base lg:text-[32px] leading-[120%] text-gray_900">
            Testimonial
          </h3>
          <div className="flex items-center justify-end gap-4">
            <button
              onClick={() => swiperRef.current.slidePrev()}
              className="size-[36px] rounded-full bg-white hover:bg-success_207 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft />
            </button>
            <button
              onClick={() => swiperRef.current.slideNext()}
              className="size-[36px] rounded-full bg-white hover:bg-success_207 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowRight />
            </button>
          </div>
        </div>

        {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"> */}
        <Swiper
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          spaceBetween={24}
          autoplay={false}
          breakpoints={{
            0: {
              slidesPerView: 1,
            },
            768: {
              slidesPerView: 2,
            },
            1024: {
              slidesPerView: 3,
            },
          }}
        >
          {testimonials.map((testimonial, index) => (
            <SwiperSlide key={testimonial.id ?? testimonial._id ?? index}>
              <TestimonialCard testimonial={testimonial} />
            </SwiperSlide>
          ))}
        </Swiper>
        {/* </div> */}
      </Container>
    </Section>
  );
};

export default Testimonial;
