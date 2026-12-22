import { Link } from 'react-router'
const CategoriesCard = ({category}) => {
  const imageUrl = Array.isArray(category.image)
    ? category.image[0]
    : category.image;

  return (
    // className=""
<Link
  to={`/shop?category=${encodeURIComponent(category.id)}`}
  className="glossy-card group flex flex-col items-center px-2 pt-4 w-50 rounded-2xl"
>
        <div className="relative z-10 w-47.5 h-32.5 overflow-hidden rounded-xl">
            <img src={imageUrl} alt={category.name}  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110" />

        </div>
        <p className="relative z-10 font-medium text-[18px] leading-[150%] text-gray_900 pt-4 pb-6 transition-colors duration-300 group-hover:text-success_207">{category.name}</p>
    </Link>
  )
}

export default CategoriesCard