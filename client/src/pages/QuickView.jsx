
import React, { useState, useEffect } from "react";
import Section from "../components/global/Section";
import Container from "../components/global/Container";
import DetailRight from "../components/product/Detailright";
import { X } from "lucide-react";

const QuickView = ({ onClose, product }) => {
  if (!product) return null;

  const { images = [], image, name } = product;

  // Normalize image array
  const productImages = (
    Array.isArray(images) ? images : images ? [images] : []
  )
    .map((item) => {
      if (typeof item === "string") return item;

      return (
        item?.url ||
        item?.imageUrl ||
        item?.secure_url ||
        item?.path ||
        item?.image ||
        ""
      );
    })
    .filter(Boolean);

  // Add primary image if it is not already in the array
  if (image && !productImages.includes(image)) {
    productImages.unshift(image);
  }

  // Fallback image
  const finalImages = productImages.length
    ? productImages
    : ["/placeholder.png"];

  const [selectedImage, setSelectedImage] = useState(finalImages[0]);

  // Reset selected image when product changes
  useEffect(() => {
    setSelectedImage(finalImages[0]);
  }, [product]);

  return (
    <Section className="fixed inset-0 z-50 overflow-auto bg-[#000000]/70">
      <div className="mt-6 flex min-h-screen items-center justify-center p-6 lg:mt-0">
        <Container className="bg-white">
          <div className="relative grid grid-cols-1 gap-6 p-6 lg:grid-cols-[648px_auto] lg:p-10">

            {/* Left Image Gallery */}
            <div className="grid grid-cols-[80px_1fr] items-start gap-3">

              {/* Thumbnails */}
              <div className="flex flex-col gap-3">
                {finalImages.map((img, index) => (
                  <button
                    key={`${img}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`h-20 w-20 overflow-hidden rounded border-2 ${
                      selectedImage === img
                        ? "border-green-500"
                        : "border-gray-200"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${name} ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Main Image */}
              <div className="h-full min-h-[350px] w-full overflow-hidden lg:h-[556px]">
                <img
                  src={selectedImage}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Product Details */}
            <div>
              <DetailRight product={product} />
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-20 rounded-full bg-gray-900 p-2 text-white hover:bg-green-500"
            >
              <X size={20} />
            </button>

          </div>
        </Container>
      </div>
    </Section>
  );
};

export default QuickView;
