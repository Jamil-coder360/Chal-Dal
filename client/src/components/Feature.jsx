import { v4 as uuidv4 } from "uuid";
import Section from './global/Section';
import Container from './global/Container';

import feature_1 from "../assets/feature_1.png"
import feature_2 from "../assets/feature_2.png"
import feature_3 from "../assets/feature_3.png"
import feature_4 from "../assets/feature_4.png"
import useBannerPlacement from '../hooks/useBannerPlacement';
import { getBannerDesktopImage } from './account/banner/bannerConstants';

// featuresData
const data=[
    {
        id: uuidv4(),
        image: feature_1,
        title:"Free Shipping",
        subtitle:"Free shipping on all your order"
    },
    {
        id: uuidv4(),
        image: feature_2,
        title:"Free Shipping",
        subtitle:"Free shipping on all your order"
    },
    {
        id: uuidv4(),
        image: feature_3,
        title:"Free Shipping",
        subtitle:"Free shipping on all your order"
    },
    {
        id: uuidv4(),
        image: feature_4,
        title:"Free Shipping",
        subtitle:"Free shipping on all your order"
    },
]

const Feature = () => {
  const banners = useBannerPlacement("home_feature");
  const featureData = data.map((item, index) => ({
    ...item,
    image: getBannerDesktopImage(banners[index]) || item.image,
    title: banners[index]?.title || item.title,
    subtitle: banners[index]?.subtitle || item.subtitle,
  }));

  return (
    <Section className="px-5 lg:px-0">
        <Container>
            <div className="glass-panel animate-fade-up-delay-1 grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:gap-6 sm:p-6 lg:grid-cols-4 lg:gap-8 lg:p-10 rounded-[16px]">
                {featureData.map((item)=>(

            <div key={item.id} className="group flex max-w-full items-center gap-3 sm:gap-4 lg:max-w-[306px] transition-transform duration-300 hover:-translate-y-1">
                <div className="h-11 w-11 flex-shrink-0 overflow-hidden rounded-xl bg-green-50 p-1.5 shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <img src={item.image} alt=""  className="h-full w-full object-contain" />
                </div>
                <div className="flex flex-col gap-1 sm:gap-2">

                <h4 className="text-[14px] font-semibold leading-[120%] text-gray_900 sm:text-[16px]">{item.title}</h4>
                <p className="text-[12px] font-normal leading-[150%] text-gray_400 sm:text-[14px]">{item.subtitle}</p>
                </div>
            </div>
))}
            </div>
        </Container>
    </Section>
  )
}

export default Feature