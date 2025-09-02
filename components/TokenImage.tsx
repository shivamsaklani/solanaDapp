import Image from "next/image"
import token from "../public/token.png"
export function TokenImage({imageUrl}:{imageUrl:string}){
    const image = imageUrl || token; 
    return(
        <>
           <div className="relative w-24 h-24"> {/* Fixed size container */}
        <Image
          src={image} 
          alt="Token image"
          className="rounded-full"
          layout="fill"        // Fill the container's width and height
          objectFit="cover"    // Ensure the image fits the container properly (crop if needed)
        />
      </div>
        </>
    )
}