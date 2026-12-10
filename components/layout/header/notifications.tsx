import { BellIcon } from "lucide-react";
import { useRouter } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";


const Notifications = () => {
  const router = useRouter();

  const handleNotificationClick = () => {
    router.push("/dashboard/notification");
  };

  return (
    // <DropdownMenu>
    //   <DropdownMenuTrigger asChild>
    //     <Button 
    //       size="icon" 
    //       variant="outline" 
    //       className="relative"
    //       onClick={handleNotificationClick}
    //     >
    //       <>
    //         <BellIcon className="animate-tada" />
    //         <span className="bg-destructive absolute -end-0.5 -top-0.5 block size-2 shrink-0 rounded-full"></span>
    //       </>
    //     </Button>
    //   </DropdownMenuTrigger>
    // </DropdownMenu>
    <></>
  );
};

export default Notifications;
