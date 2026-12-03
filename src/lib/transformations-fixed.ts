import type { Transformation } from "./transformations";
import antes from "@/assets/transformacoes/senhora-antes.jpg";
import maravilhosa from "@/assets/transformacoes/senhora-depois-maravilhosa.jpg";
import renovada from "@/assets/transformacoes/senhora-autoestima-renovada.jpg";
import nuncaFoi from "@/assets/transformacoes/senhora-nunca-foi-so-sobrancelhas.jpg";
import reageAi from "@/assets/transformacoes/senhora-reage-ai.jpg";
import antesDepois from "@/assets/transformacoes/senhora-antes-e-depois.jpg";
import falhasAntes from "@/assets/transformacoes/sobrancelha-falhas-antes.jpg";
import falhasDepois from "@/assets/transformacoes/sobrancelha-falhas-depois.jpg";
import investimento from "@/assets/transformacoes/sobrancelha-transformacao-investimento.jpg";
import videoCapa from "@/assets/transformacoes/sobrancelha-video-capa.jpg";
import hydraGloss from "@/assets/transformacoes/labial-hydra-gloss-antes-depois.jpg";

/**
 * Transformações reais tiradas do destaque "Transformação" do Instagram @sabrine_sobrancelhas.
 * Ficam sempre no topo da galeria; as fotos que a Sabrine sobe pelo /admin aparecem depois.
 */
const base = { category: "sobrancelha" as const, visible: true, createdAt: "2026-12-03T00:00:00Z" };

export const FIXED_TRANSFORMATIONS: Transformation[] = [
  {
    ...base,
    id: "fixa-rejuvenescimento",
    sortOrder: -10,
    imageUrl: antes,
    afterImageUrl: maravilhosa,
    caption: "Rejuvenescimento pelo olhar: assim ela chegou e assim ela saiu.",
  },
  {
    ...base,
    id: "fixa-falhas",
    sortOrder: -9,
    imageUrl: falhasAntes,
    afterImageUrl: falhasDepois,
    caption: "Sobrancelhas ralinhas e com falhas: antes e depois da micropigmentação.",
  },
  {
    ...base,
    id: "fixa-video",
    sortOrder: -8,
    imageUrl: videoCapa,
    afterImageUrl: null,
    videoUrl: "/images/transformacao-sobrancelha-video.mp4",
    caption: "Resultado em vídeo: micropigmentação de sobrancelhas.",
  },
  {
    ...base,
    id: "fixa-investimento",
    sortOrder: -7,
    imageUrl: investimento,
    afterImageUrl: null,
    caption: "Transformação: micropigmentação é investimento.",
  },
  {
    ...base,
    id: "fixa-antes-e-depois",
    sortOrder: -5,
    imageUrl: antesDepois,
    afterImageUrl: null,
    caption: "Antes e depois na mesma imagem.",
  },
  {
    ...base,
    id: "fixa-autoestima",
    sortOrder: -4,
    imageUrl: renovada,
    afterImageUrl: null,
    caption: "Autoestima renovada.",
  },
  {
    ...base,
    id: "fixa-nunca-foi-so",
    sortOrder: -3,
    imageUrl: nuncaFoi,
    afterImageUrl: null,
    caption: "Nunca foi só sobrancelhas.",
  },
  {
    ...base,
    id: "fixa-reage-ai",
    sortOrder: -2,
    imageUrl: reageAi,
    afterImageUrl: null,
    caption: "Naturalidade que rejuvenesce.",
  },
  {
    ...base,
    id: "fixa-hydra-gloss",
    category: "labial",
    sortOrder: -1,
    imageUrl: hydraGloss,
    afterImageUrl: null,
    caption: "Hydra Gloss: hidratação profunda labial, antes e depois.",
  },
];
