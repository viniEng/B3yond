import { Grid, Box, Container, Divider } from "@mui/material";
import { useState } from "react";
import { SearchInput } from "../../../shared/components/SearchInput";
import NewIdeaCard from "../components/NewIdeaCard";
import IdeaCard from "../components/IdeaCard";
import IdeasFilter from "../components/IdeasFilter";
import { PageHeader } from "../../../shared/components/PageHeader";

const mockIdeas = [
  {
    id: 1,
    user: { avatarUrl: "/avatar1.png", name: "Ana Souza", username: "ana" },
    content: {
      title: "Plataforma de Inovação",
      description: "Criar uma plataforma aberta para ideias.",
      category: "Inovação",
      createdAt: new Date("2025-08-01"),
    },
    likes: 10,
    comments: [
      { id: 1, user: { avatarUrl: "/avatar2.png", name: "Carlos Lima", username: "carlos" }, content: { title: "", description: "Muito boa a ideia!" } },
      { id: 2, user: { avatarUrl: "/avatar2.png", name: "Carlos Lima", username: "carlos" }, content: { title: "", description: "Apoio!" } },
    ],
  },
  {
    id: 2,
    user: { avatarUrl: "/avatar3.png", name: "Mariana Alves", username: "mariana" },
    content: {
      title: "Gamificação",
      description: "Adicionar ranking e pontos para incentivar a participação.",
      category: "Gamificação",
      createdAt: new Date("2025-08-05"),
    },
    likes: 7,
    comments: [],
  },
];

export default function IdeasPage() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<{
    categories: string[];
    startDate: Date | null;
    endDate: Date | null;
    minLikes: number | null;
  }>({
    categories: [],
    startDate: null,
    endDate: null,
    minLikes: null,
  });

  const filteredIdeas = mockIdeas.filter((idea) => {
    const matchesSearch = idea.content.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filters.categories.length === 0 || filters.categories.includes(idea.content.category);
    const matchesLikes = filters.minLikes === null || idea.likes >= filters.minLikes;
    const matchesDate =
      (!filters.startDate || idea.content.createdAt >= filters.startDate) &&
      (!filters.endDate || idea.content.createdAt <= filters.endDate);

    return matchesSearch && matchesCategory && matchesLikes && matchesDate;
  });

  return (
    <>
      <PageHeader />

      <Container maxWidth={false} sx={{ px: { xs: 2, sm: 5, md: 8 }, mt: 6 }}>
        <Box mb={3}>
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ideias..."
          />
        </Box>

        <Grid container spacing={5} alignItems="flex-start">
          {/* Coluna esquerda */}
          <Grid item xs={12} md={8}>
            <Box mb={2}>
              <NewIdeaCard />
            </Box>

            <Divider sx={{ my: 3, borderColor: "#ddd" }} />

            {filteredIdeas.map((idea) => (
              <Box mb={2} key={idea.id}>
                <IdeaCard {...idea} />
              </Box>
            ))}
          </Grid>

          {/* Coluna direita */}
          <Grid item xs={12} md={4}>
            <IdeasFilter
              categories={["Inovação", "Gamificação", "Sustentabilidade"]}
              onFilterChange={setFilters}
            />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
