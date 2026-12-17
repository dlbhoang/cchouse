"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { maskPhone } from "@/lib/utils";

const PhoneBtn = ({
  phone,
  revealLabel,
  className,
}: {
  phone: string;
  revealLabel?: string;
  className?: string;
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [hasRevealed, setHasRevealed] = useState(false);

  const handleClick = () => {
    if (!hasRevealed) {
      setIsRevealed(true);
      setHasRevealed(true);
    } else {
      // Make the call
      window.location.href = `tel:${phone}`;
    }
  };

  const displayText = isRevealed ? phone : maskPhone(phone);

  return (
    <Button
      type="button"
      variant="link"
      className={["p-0", className].filter(Boolean).join(" ")}
      onClick={handleClick}
    >
      {displayText}{!isRevealed && revealLabel && <span className="phone-reveal-label">{revealLabel}</span>}
    </Button>
  );
};

export default PhoneBtn;
