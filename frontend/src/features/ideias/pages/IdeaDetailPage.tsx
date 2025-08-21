import { useEffect, useRef, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Skeleton,
} from "@mui/material";

import IdeaCard from "../components/IdeiaCard";
import ReactionBar from "../components/ReactionBar";
import CommentList from "../components/CommentList";
import CommentComposer from "../components/CommentComposer";
import {
  obterIdeia,
  listarComentarios,
  comentarIdeia,
  reagirIdeia,
  iniciarMisskeyAuth,
  reagirComentario,            // <<— ADICIONE
  responderComentario,         // <<— se já estiver usando reply inline
} from "../services/api";

export default function IdeaDetailPage() {
  const { id = "" } = useParams();
  const [idea, setIdea] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const composerRef = useRef<HTMLDivElement | null>(null);

  async function load() {
    setLoading(true);
    try {
      const i = await obterIdeia(id);
      setIdea(i);
      const c = await listarComentarios(id);
      setComments(c.items);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (idea?.title) document.title = `${idea.title} – Ideias`;
  }, [idea?.title]);

  const onLike = async () => {
    try {
      await reagirIdeia(id, "❤️");
      await load();
    } catch (e: any) {
      if (String(e?.message || "").includes("no_misskey_account")) {
        const r = await iniciarMisskeyAuth();
        window.location.href = r.url;
      }
    }
  };

  const onComment = async (text: string) => {
    try {
      await comentarIdeia(id, text);
      const c = await listarComentarios(id);
      setComments(c.items);
    } catch (e: any) {
      if (String(e?.message || "").includes("no_misskey_account")) {
        const r = await iniciarMisskeyAuth();
        window.location.href = r.url;
      }
    }
  };

  // *** NOVO: reagir a um comentário ***
  const onReactComment = async (noteId: string, reaction = "❤️") => {
    try {
      await reagirComentario(id, noteId, reaction);
      // recarrega só os comentários
      const c = await listarComentarios(id);
      setComments(c.items);
    } catch (e: any) {
      // se o backend já ignora "ALREADY_REACTED", quase não cai aqui;
      // mas se cair por falta de conta Misskey, iniciamos MiAuth.
      if (String(e?.message || "").includes("no_misskey_account")) {
        const r = await iniciarMisskeyAuth();
        window.location.href = r.url;
      }
    }
  };

  const scrollToComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* faixa com breadcrumb + título */}
      <Box sx={{ bgcolor: "primary.main", color: "primary.contrastText", py: 3 }}>
        <Container maxWidth="md">
          <Breadcrumbs
            aria-label="breadcrumb"
            sx={{
              color: "primary.contrastText",
              mb: 1,
              "& a": { color: "primary.contrastText", textDecoration: "none" },
            }}
          >
            <Link component={RouterLink} to="/app">Home</Link>
            <Link component={RouterLink} to="/app/ideias">Ideias</Link>
            <Typography color="inherit">
              {loading ? (
                <Skeleton width={180} sx={{ bgcolor: "rgba(255,255,255,.4)" }} />
              ) : (
                idea?.title ?? "Ideia"
              )}
            </Typography>
          </Breadcrumbs>

          <Typography variant="h4" fontWeight={800}>
            {loading ? (
              <Skeleton width="60%" sx={{ bgcolor: "rgba(255,255,255,.4)" }} />
            ) : (
              idea?.title ?? id
            )}
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ mt: 4, mb: 8 }}>
        {loading && <Typography sx={{ mt: 2 }}>Carregando…</Typography>}

        {idea && (
          <>
            <IdeaCard
              avatarUrl={idea.author?.avatarUrl || ""}
              name={idea.author?.name || ""}
              username={idea.author?.username || ""}
              title={idea.title}
              description={idea.description}
              category={idea.category}
              stats={idea.stats}
            />

            <ReactionBar onLike={onLike} onCommentClick={scrollToComposer} />

            <Box sx={{ mt: 4 }} ref={composerRef}>
              <CommentComposer onSubmit={onComment} />
              <Box sx={{ mt: 3 }}>
                <CommentList
                  items={comments}
                  onReact={onReactComment}               // <<— PASSA O HANDLER
                  // se você já tiver reply inline, passe o onReply aqui:
                  // onReply={(noteId) => abrirComposerParaResponder(noteId)}
                />
              </Box>
            </Box>
          </>
        )}
      </Container>
    </>
  );
}
