import type { Transformation } from "./transformations";
import antes from "@/assets/transformacoes/senhora-antes.jpg";
import maravilhosa from "@/assets/transformacoes/senhora-depois-maravilhosa.jpg";
import renovada from "@/assets/transformacoes/senhora-autoestima-renovada.jpg";
import nuncaFoi from "@/assets/transformacoes/senhora-nunca-foi-so-sobrancelhas.jpg";
import reageAi from "@/assets/transformacoes/senhora-reage-ai.jpg";
import antesDepois from "@/assets/transformacoes/senhora-antes-e-depois.jpg";

/**
 * Transformações reais tiradas do destaque "Transformação" do Instagram @sabrine_sobrancelhas.
 * Ficam sempre no topo da galeria; as fotos que a Sabrine sobe pelo /admin aparecem depois.
 */
const base = { category: "sobrancelha" as const, visible: true, createdAt: "2026-12-03T00:00:00Z" };

export const FIXED_TRANSFORMATIONS: Transformation[] = [
  {
    ...base,
    id: "fixa-rejuvenescimento",
    sortOrder: -6,
    imageUrl: antes,
    afterImageUrl: maravilhosa,
    caption: "Rejuvenescimento pelo olhar: assim ela chegou e assim ela saiu.",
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
];
