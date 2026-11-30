import { Route, Routes } from "react-router";
import DetalheMembro from "./componentes/DetalheMembro";
import Grupos from "./componentes/Grupos";
import Layout from "./componentes/Layout";
import Membros from "./componentes/Membros";
import NaoEncontrada from "./componentes/NaoEncontrada";
import NovoMembro from "./componentes/NovoMembro";
import VisaoGeral from "./componentes/VisaoGeral";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<VisaoGeral />} />
        <Route path="/membros" element={<Membros />} />
        <Route path="/membros/novo" element={<NovoMembro />} />
        <Route path="/membros/:id" element={<DetalheMembro />} />
        <Route path="/grupos" element={<Grupos />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
