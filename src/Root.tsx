import "./fonts";
import { Composition, Still } from "remotion";
import { Banner, LogoAvatar, LogoFull } from "./brand/Brand";
import { Bhangarh, totalFrames } from "./episodes/bhangarh/Bhangarh";
import { Kuldhara, totalFrames as kuldharaFrames } from "./episodes/kuldhara/Kuldhara";
import { ShaniwarWada, totalFrames as shaniwarFrames } from "./episodes/shaniwar-wada/ShaniwarWada";
import { FPS, H, W } from "./lib/util";
import { Roopkund, totalFrames as roopkundFrames } from "./episodes/roopkund/Roopkund";
import { Pushpak, totalFrames as pushpakFrames } from "./episodes/pushpak/Pushpak";
import { Gumnaami, totalFrames as gumnaamiFrames } from "./episodes/gumnaami/Gumnaami";
import { Tanot, totalFrames as tanotFrames } from "./episodes/tanot/Tanot";
import { ShastriBhabha, totalFrames as shastriBhabhaFrames } from "./episodes/shastri-bhabha/ShastriBhabha";
import { Bhootiya5, Bhootiya5Thumb, totalFrames as bhootiya5Frames } from "./episodes/bhootiya-5/Bhootiya5";
import { Jatinga, totalFrames as jatingaFrames } from "./episodes/jatinga/Jatinga";
import { ShivajiEscape, totalFrames as shivajiFrames } from "./episodes/shivaji-agra-escape/ShivajiEscape";
import { TowerRavens, towerRavensFrames } from "./episodes/tower-ravens/TowerRavens";
import { Flight19, flight19Frames } from "./episodes/flight-19/Flight19";
import { DyatlovPass, dyatlovFrames } from "./episodes/dyatlov-pass/DyatlovPass";
import { ChandBaori, chandBaoriFrames } from "./episodes/chand-baori/ChandBaori";
import { GolcondaClap, golcondaFrames } from "./episodes/golconda-clap/GolcondaClap";
import { Kiradu, kiraduFrames } from "./episodes/kiradu/Kiradu";
import { IslandOfDolls, islandOfDollsFrames } from "./episodes/island-of-dolls/IslandOfDolls";
import { KohinoorCurse, kohinoorFrames } from "./episodes/kohinoor-curse/KohinoorCurse";
import { Kailasa, kailasaFrames } from "./episodes/kailasa-ellora/Kailasa";
import { Flannan, flannanFrames } from "./episodes/flannan-isles/Flannan";
import { GtaLeak, gtaLeakFrames } from "./episodes/gta6-leak/GtaLeak";
import { RobertDoll, robertDollFrames } from "./episodes/robert-doll/RobertDoll";
import { Padmanabha, padmanabhaFrames } from "./episodes/padmanabhaswamy/Padmanabha";
import { Mh370, mh370Frames } from "./episodes/mh370/Mh370";
import { Malcha, malchaFrames } from "./episodes/malcha-mahal/Malcha";
import { BrownLady, brownLadyFrames } from "./episodes/brown-lady/BrownLady";
import { Dwarka, dwarkaFrames } from "./episodes/dwarka/Dwarka";
import { Poveglia, povegliaFrames } from "./episodes/poveglia/Poveglia";
import { Mummy, mummyFrames } from "./episodes/mummy-pharaoh/Mummy";
import { KaalaPaani, kaalaPaaniFrames } from "./episodes/kaala-paani/KaalaPaani";
import { Titanic, titanicFrames } from "./episodes/titanic/Titanic";
import { Agrasen, agrasenFrames } from "./episodes/agrasen-baoli/Agrasen";
import { NorthSentinel, northSentinelFrames } from "./episodes/north-sentinel/NorthSentinel";
import { ChernobylFoot, chernobylFootFrames } from "./episodes/chernobyl-foot/ChernobylFoot";
import { TipuRockets, tipuRocketsFrames } from "./episodes/tipu-rockets/TipuRockets";
import { Nalanda, nalandaFrames } from "./episodes/nalanda/Nalanda";
import { TowerOfLondon, towerOfLondonFrames } from "./episodes/tower-of-london/TowerOfLondon";
import { KonarkMagnet, konarkMagnetFrames } from "./episodes/konark-magnet/KonarkMagnet";
import { DowHillEp, dowHillFrames } from "./episodes/dow-hill/DowHill";
import { Hampi, hampiFrames } from "./episodes/hampi/Hampi";
import { SavoyMussoorie, savoyMussoorieFrames } from "./episodes/savoy-mussoorie/SavoyMussoorie";
import { Kalinga, kalingaFrames } from "./episodes/kalinga/Kalinga";
import { PepsiWater, pepsiWaterFrames } from "./episodes/pepsi-water/PepsiWater";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Bhangarh" component={Bhangarh} durationInFrames={totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Kuldhara" component={Kuldhara} durationInFrames={kuldharaFrames} fps={FPS} width={W} height={H} />
      <Composition id="ShaniwarWada" component={ShaniwarWada} durationInFrames={shaniwarFrames} fps={FPS} width={W} height={H} />
      <Composition id="Roopkund" component={Roopkund} durationInFrames={roopkundFrames} fps={FPS} width={W} height={H} />
      <Composition id="Pushpak" component={Pushpak} durationInFrames={pushpakFrames} fps={FPS} width={W} height={H} />
      <Composition id="Gumnaami" component={Gumnaami} durationInFrames={gumnaamiFrames} fps={FPS} width={W} height={H} />
      <Composition id="Tanot" component={Tanot} durationInFrames={tanotFrames} fps={FPS} width={W} height={H} />
      <Composition id="ShastriBhabha" component={ShastriBhabha} durationInFrames={shastriBhabhaFrames} fps={FPS} width={W} height={H} />
      <Composition id="Jatinga" component={Jatinga} durationInFrames={jatingaFrames} fps={FPS} width={W} height={H} />
      <Composition id="ShivajiEscape" component={ShivajiEscape} durationInFrames={shivajiFrames} fps={FPS} width={W} height={H} />
      <Composition id="TowerRavens" component={TowerRavens} durationInFrames={towerRavensFrames} fps={FPS} width={W} height={H} />
      <Composition id="Flight19" component={Flight19} durationInFrames={flight19Frames} fps={FPS} width={W} height={H} />
      <Composition id="DyatlovPass" component={DyatlovPass} durationInFrames={dyatlovFrames} fps={FPS} width={W} height={H} />
      <Composition id="ChandBaori" component={ChandBaori} durationInFrames={chandBaoriFrames} fps={FPS} width={W} height={H} />
      <Composition id="GolcondaClap" component={GolcondaClap} durationInFrames={golcondaFrames} fps={FPS} width={W} height={H} />
      <Composition id="Kiradu" component={Kiradu} durationInFrames={kiraduFrames} fps={FPS} width={W} height={H} />
      <Composition id="IslandOfDolls" component={IslandOfDolls} durationInFrames={islandOfDollsFrames} fps={FPS} width={W} height={H} />
      <Composition id="KohinoorCurse" component={KohinoorCurse} durationInFrames={kohinoorFrames} fps={FPS} width={W} height={H} />
      <Composition id="Kailasa" component={Kailasa} durationInFrames={kailasaFrames} fps={FPS} width={W} height={H} />
      <Composition id="Flannan" component={Flannan} durationInFrames={flannanFrames} fps={FPS} width={W} height={H} />
      <Composition id="GtaLeak" component={GtaLeak} durationInFrames={gtaLeakFrames} fps={FPS} width={W} height={H} />
      <Composition id="RobertDoll" component={RobertDoll} durationInFrames={robertDollFrames} fps={FPS} width={W} height={H} />
      <Composition id="Padmanabha" component={Padmanabha} durationInFrames={padmanabhaFrames} fps={FPS} width={W} height={H} />
      <Composition id="Mh370" component={Mh370} durationInFrames={mh370Frames} fps={FPS} width={W} height={H} />
      <Composition id="Malcha" component={Malcha} durationInFrames={malchaFrames} fps={FPS} width={W} height={H} />
      <Composition id="BrownLady" component={BrownLady} durationInFrames={brownLadyFrames} fps={FPS} width={W} height={H} />
      <Composition id="Dwarka" component={Dwarka} durationInFrames={dwarkaFrames} fps={FPS} width={W} height={H} />
      <Composition id="Poveglia" component={Poveglia} durationInFrames={povegliaFrames} fps={FPS} width={W} height={H} />
      <Composition id="Mummy" component={Mummy} durationInFrames={mummyFrames} fps={FPS} width={W} height={H} />
      <Composition id="KaalaPaani" component={KaalaPaani} durationInFrames={kaalaPaaniFrames} fps={FPS} width={W} height={H} />
      <Composition id="Titanic" component={Titanic} durationInFrames={titanicFrames} fps={FPS} width={W} height={H} />
      <Composition id="Agrasen" component={Agrasen} durationInFrames={agrasenFrames} fps={FPS} width={W} height={H} />
      <Composition id="NorthSentinel" component={NorthSentinel} durationInFrames={northSentinelFrames} fps={FPS} width={W} height={H} />
      <Composition id="ChernobylFoot" component={ChernobylFoot} durationInFrames={chernobylFootFrames} fps={FPS} width={W} height={H} />
      <Composition id="TipuRockets" component={TipuRockets} durationInFrames={tipuRocketsFrames} fps={FPS} width={W} height={H} />
      <Composition id="Nalanda" component={Nalanda} durationInFrames={nalandaFrames} fps={FPS} width={W} height={H} />
      <Composition id="TowerOfLondon" component={TowerOfLondon} durationInFrames={towerOfLondonFrames} fps={FPS} width={W} height={H} />
      <Composition id="KonarkMagnet" component={KonarkMagnet} durationInFrames={konarkMagnetFrames} fps={FPS} width={W} height={H} />
      <Composition id="DowHill" component={DowHillEp} durationInFrames={dowHillFrames} fps={FPS} width={W} height={H} />
      <Composition id="Hampi" component={Hampi} durationInFrames={hampiFrames} fps={FPS} width={W} height={H} />
      <Composition id="SavoyMussoorie" component={SavoyMussoorie} durationInFrames={savoyMussoorieFrames} fps={FPS} width={W} height={H} />
      <Composition id="Kalinga" component={Kalinga} durationInFrames={kalingaFrames} fps={FPS} width={W} height={H} />
      <Composition id="PepsiWater" component={PepsiWater} durationInFrames={pepsiWaterFrames} fps={FPS} width={W} height={H} />
      <Composition id="Bhootiya5" component={Bhootiya5} durationInFrames={bhootiya5Frames} fps={FPS} width={1920} height={1080} />
      <Still id="Bhootiya5Thumb" component={Bhootiya5Thumb} width={1280} height={720} />
      <Still id="LogoAvatar" component={LogoAvatar} width={800} height={800} />
      <Still id="LogoFull" component={LogoFull} width={1200} height={1200} />
      <Still id="Banner" component={Banner} width={2560} height={1440} />
    </>
  );
};
