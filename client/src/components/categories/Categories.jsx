import React, { useEffect, useState } from "react";
import Section from "../global/Section";
import Container from "../global/Container";
import Button from "../global/Button";
import { ArrowRight } from "lucide-react";
import CategoriesCard from "./CategoriesCard";
import { Link } from "react-router";

const Categories = () => {
  const [categories, setCategories] = useState([]);
useEffect(() => {
  fetch(`${import.meta.env.VITE_API_URL}/categories`)
    .then((res) => res.json())
    .then((data) => {
      setCategories(data.data || []);
    })
    .catch((error) => {
      console.error("Failed to fetch categories:", error);
    });
}, []);

  console.log(categories);

  return (
    <Section className="py-15 px-5 lg:px-0">
      <Container>
        <div>
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-semibold text-base lg:text-[32px] leading-[120%] text-gray_900">
              Popular Categories
            </h3>
            <Link to={`/shop?category=`}>
              <Button variant={"transparent"}>
                View All <ArrowRight />{" "}
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <CategoriesCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
};

export default Categories;
