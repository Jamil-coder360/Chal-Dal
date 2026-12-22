import Hero from "../components/Hero";
import Feature from "../components/Feature";
import Categories from "../components/categories/Categories";
import Product from "../components/product/Product";
import Follow from "../components/Follow";
import HotDeal from "../components/product/HotDeal";
import Bannar from "../components/Bannar";
import DiscountBannar from "../components/DiscountBannar";
import Featured from "../components/product/Featured";
import Blog from "../components/blog/Blog";
import Testimonial from "../components/testimonial/Testimonial";
import CompanyLogo from "../components/CompanyLogo";
import ScrollReveal from "../components/global/ScrollReveal";

const HomePage = () => {
  return (
    <>
      <Hero />
      <ScrollReveal variant="fade-up" delay={40}>
        <Feature />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <Categories />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <Product />
      </ScrollReveal>
      <ScrollReveal variant="zoom-in" delay={60}>
        <Bannar />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <HotDeal />
      </ScrollReveal>
      <ScrollReveal variant="zoom-in" delay={60}>
        <DiscountBannar />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <Featured />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <Blog />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <Testimonial />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <CompanyLogo />
      </ScrollReveal>
      <ScrollReveal variant="fade-up" delay={60}>
        <Follow />
      </ScrollReveal>
    </>
  );
};

export default HomePage;
