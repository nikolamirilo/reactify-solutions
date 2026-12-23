import Image from "@/components/Common/Image";
import Link from "next/link";

const RelatedPost = ({
  image,
  slug,
  title,
  date,
}: {
  image: string;
  slug: string;
  title: string;
  date: string;
}) => {
  return (
    <div className="flex items-center lg:block xl:flex">
      <div className="mr-5 lg:mb-3 xl:mb-0">
        <div className="relative h-[3.75rem] w-[4.375rem] overflow-hidden rounded-md sm:h-[4.6875rem] sm:w-[5.3125rem]">
          <Image src={image} alt={title} fill />
        </div>
      </div>
      <div className="w-full">
        <h5>
          <Link
            href={slug}
            className="mb-[0.375rem] block text-base font-medium leading-snug text-white hover:text-primaryColor"
          >
            {title}
          </Link>
        </h5>
        <p className="text-xs font-medium text-textColor">{date}</p>
      </div>
    </div>
  );
};

export default RelatedPost;
