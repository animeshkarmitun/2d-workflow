import React from "react";
import {
  CharacterRig,
  resolveCharacterAppearance,
  type CharacterProps,
} from "../../../components/Characters";

export const Rakib: React.FC<CharacterProps & { schoolUniform?: boolean }> = ({
  schoolUniform = false,
  ...props
}) => (
  <CharacterRig
    blinkOffset={14}
    appearance={resolveCharacterAppearance(schoolUniform ? "schoolStudent" : "poorYouth")}
    {...props}
  />
);

export const KarimSaheb: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={41}
    appearance={resolveCharacterAppearance("richBusinessman")}
    {...props}
  />
);

export const Sajal: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={28}
    appearance={resolveCharacterAppearance("modernYouth")}
    {...props}
  />
);

export const Amena: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={63}
    appearance={resolveCharacterAppearance(
      props.expression === "sick" ? "sickMother" : "mother",
      props.expression === "sick"
        ? { outfitColor: "#a78bfa", outfitAccent: "#7c3aed", shawlColor: "#cbd5e1" }
        : { outfitColor: "#a78bfa", outfitAccent: "#6d28d9" }
    )}
    {...props}
  />
);

export const RahimChacha: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={82}
    appearance={resolveCharacterAppearance("elderWorker")}
    {...props}
  />
);

export const Darowan: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={52}
    appearance={resolveCharacterAppearance("securityGuard")}
    {...props}
  />
);

export const Worker: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={37}
    appearance={resolveCharacterAppearance("worker")}
    {...props}
  />
);

export const Firefighter: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={19}
    appearance={resolveCharacterAppearance("firefighter")}
    {...props}
  />
);
