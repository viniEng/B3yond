// src/features/ideas/pages/IdeaDetailPage.tsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Container, Box, Typography } from "@mui/material";
import { PageHeader } from "../../../shared/components/PageHeader";
import IdeaCard from "../components/IdeiaCard";
import ReactionBar from "../components/ReactionBar";
import CommentList from "../components/CommentList";
import CommentComposer from "../components/CommentComposer";
import { obterIdeia, listarComentarios, comentarIdeia, reagirIdeia, iniciarMisskeyAuth } from "../services/api";

export default function IdeaDetailPage() {
  const { id = "" } = useParams();
  const [idea, setIdea] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const onLike = async () => {
    try {
      await reagirIdeia(id, "❤️"); // ou 👍
      await load(); // simples; pode fazer otimista se quiser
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

  return (
    <>
      <PageHeader />
      <Container maxWidth="md" sx={{ mt: 6 }}>
        {loading && <Typography>Carregando…</Typography>}
        {idea && (
          <>
            <IdeaCard
              avatarUrl={idea.author?.avatarUrl}
              name={idea.author?.name}
              username={idea.author?.username}
              title={idea.title}
              description={idea.description}
              category={idea.category}
              stats={idea.stats}
            />
            <ReactionBar onLike={onLike} onCommentClick={() => { /* scroll até composer */ }} />

            <Box sx={{ mt: 4 }}>
              <CommentComposer onSubmit={onComment} />
              <Box sx={{ mt: 3 }}>
                <CommentList items={comments} />
              </Box>
            </Box>
          </>
        )}
      </Container>
    </>
  );
}
