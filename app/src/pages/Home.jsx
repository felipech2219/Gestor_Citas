import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dumbbell, PlusCircle, Users, CalendarDays, ArrowRight, CheckCircle2, Clock3, ClipboardList, CalendarCheck, Settings2, ShieldCheck } from "lucide-react";
import logo from "@/assets/logo.png";

function Home() {
  const { isAuthenticated, hasRole } = useAuth();
  const isAdmin = hasRole(["Administrador"]);
  const isTrainer = hasRole(["Entrenador", "Empleado"]);
  const isClient = hasRole(["Cliente"]);
  const isGuest = !isAuthenticated;

  const description = isTrainer
    ? "Consulta tus citas asignadas, horarios y restricciones de agenda."
    : isAdmin
    ? "Administra servicios, adicionales, entrenadores, horarios y citas del centro."
    : isClient
    ? "Consulta los servicios y reserva sesiones con entrenadores especializados."
    : "Gestiona tus citas de entrenamiento de forma rápida y sencilla. Reserva sesiones con entrenadores especializados.";

  if (isAdmin) {
    return (
      <div className="w-full space-y-10 sm:space-y-14">
        <section aria-labelledby="admin-home-title" className="relative isolate overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white shadow-xl shadow-slate-900/10 sm:px-10 sm:py-14 lg:px-14">
          <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-80 w-80 rounded-full border-[36px] border-red-600/20 sm:h-[26rem] sm:w-[26rem]" />
          <div aria-hidden="true" className="absolute -bottom-20 right-24 -z-10 h-52 w-52 rounded-full bg-red-600/10 blur-3xl" />
          <div className="relative max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-2">
              <img src={logo} alt="" className="h-10 w-10 rounded-full object-contain" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-300 sm:text-sm">Panel de administración</span>
            </div>
            <h1 id="admin-home-title" className="mb-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">Gestión de <span className="text-red-500">KRONOS GYM</span></h1>
            <p className="mb-7 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">Administra la operación diaria del gimnasio: citas, agenda, equipo y servicios desde un solo lugar.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="min-h-11 bg-red-600 px-5 text-white hover:bg-red-700"><Link to="/appointments"><ClipboardList aria-hidden="true" className="h-4 w-4" />Gestionar citas</Link></Button>
              <Button asChild variant="outline" size="lg" className="min-h-11 border-slate-500 bg-slate-900/40 text-white hover:bg-slate-800 hover:text-white"><Link to="/schedule-agenda"><CalendarDays aria-hidden="true" className="h-4 w-4" />Agenda general</Link></Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="admin-actions-title" className="space-y-6">
          <div><p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-700">Accesos de administración</p><h2 id="admin-actions-title" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Operación del gimnasio</h2><p className="mt-2 text-slate-600">Accede rápidamente a las áreas que necesitas gestionar.</p></div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><CalendarCheck aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Citas</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Consulta y administra las citas del gimnasio y sus estados.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/appointments">Abrir gestión de citas <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><CalendarDays aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Agenda y horarios</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Revisa la agenda general y organiza los horarios de atención.</p><div className="flex flex-wrap gap-x-4"><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/schedule-agenda">Ver agenda <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/schedules">Gestionar horarios</Link></Button></div></CardContent></Card>
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Users aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Entrenadores</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Consulta el equipo y la información de sus perfiles.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/employees">Ver entrenadores <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Dumbbell aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Servicios principales</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Mantén actualizado el catálogo de entrenamiento.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/services">Gestionar servicios <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><PlusCircle aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Servicios adicionales</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Administra las opciones adicionales disponibles.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/extras">Gestionar adicionales <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Settings2 aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Restricciones de horario</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Consulta y gestiona bloqueos y restricciones de disponibilidad.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/restrictions">Gestionar restricciones <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
          </div>
        </section>
      </div>
    );
  }

  if (isGuest) {
    return (
      <div className="w-full space-y-12 sm:space-y-16">
        <section aria-labelledby="guest-home-title" className="relative isolate overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-white shadow-xl shadow-slate-900/10 sm:px-10 sm:py-16 lg:px-16">
          <div aria-hidden="true" className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full border-[36px] border-red-600/20 sm:h-[26rem] sm:w-[26rem]" />
          <div className="relative max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-2">
              <img src={logo} alt="" className="h-12 w-12 object-contain" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-300 sm:text-sm">Bienvenido a KRONOS GYM</span>
            </div>
            <h1 id="guest-home-title" className="mb-5 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">Entrena fuerte.<br /><span className="text-red-500">Vive mejor.</span></h1>
            <p className="mb-8 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">Conoce nuestros servicios, opciones adicionales y entrenadores. Explora el gimnasio a tu ritmo.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="min-h-11 bg-red-600 px-5 text-white hover:bg-red-700"><Link to="/services">Ver servicios <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button>
              <Button asChild variant="outline" size="lg" className="min-h-11 border-slate-500 bg-slate-900/40 text-white hover:bg-slate-800 hover:text-white"><Link to="/login">Iniciar sesión</Link></Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="guest-services-title" className="space-y-6">
          <div><p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-700">Conoce KRONOS GYM</p><h2 id="guest-services-title" className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Servicios</h2><p className="mt-3 max-w-2xl leading-relaxed text-slate-600">Explora nuestras opciones de entrenamiento y conoce al equipo que te acompañará.</p></div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Dumbbell aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Servicios principales</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Conoce los paquetes de entrenamiento, sus costos y duración.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/services">Explorar servicios <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><PlusCircle aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Servicios adicionales</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Descubre opciones que complementan tu entrenamiento y bienestar.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/extras">Ver adicionales <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Users aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Entrenadores</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Conoce a los especialistas y encuentra el acompañamiento ideal.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/employees">Conocer entrenadores <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
          </div>
        </section>
      </div>
    );
  }

  if (isTrainer) {
    return (
      <div className="w-full space-y-8 sm:space-y-10">
        <section aria-labelledby="trainer-home-title" className="relative isolate overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white shadow-xl shadow-slate-900/10 sm:px-10 sm:py-14 lg:px-14">
          <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-80 w-80 rounded-full border-[36px] border-red-600/20 sm:h-[26rem] sm:w-[26rem]" />
          <div className="relative max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-2">
              <img src={logo} alt="" className="h-10 w-10 rounded-full object-contain" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-300 sm:text-sm">Panel del entrenador</span>
            </div>
            <h1 id="trainer-home-title" className="mb-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">Tu agenda en <span className="text-red-500">KRONOS GYM</span></h1>
            <p className="mb-7 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">Consulta tus citas, revisa tu agenda y mantén al día tu perfil profesional.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="min-h-11 bg-red-600 px-5 text-white hover:bg-red-700"><Link to="/appointments"><CalendarCheck aria-hidden="true" className="h-4 w-4" />Mis Citas</Link></Button>
              <Button asChild variant="outline" size="lg" className="min-h-11 border-slate-500 bg-slate-900/40 text-white hover:bg-slate-800 hover:text-white"><Link to="/schedule-agenda"><CalendarDays aria-hidden="true" className="h-4 w-4" />Mi Agenda</Link></Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="trainer-actions-title" className="space-y-6">
          <div><p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-700">Accesos directos</p><h2 id="trainer-actions-title" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Tu trabajo diario</h2></div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="flex flex-col justify-between border-slate-200 shadow-sm"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><ClipboardList aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Citas asignadas</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm leading-relaxed text-slate-600">Consulta tus próximas sesiones y la información de cada cliente.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700"><Link to="/appointments">Ver mis citas <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="flex flex-col justify-between border-slate-200 shadow-sm"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><CalendarDays aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Agenda y horarios</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm leading-relaxed text-slate-600">Revisa tus horarios asignados y las horas disponibles para atender.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700"><Link to="/schedule-agenda">Abrir mi agenda <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
            <Card className="flex flex-col justify-between border-slate-200 shadow-sm"><CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Users aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Perfil profesional</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm leading-relaxed text-slate-600">Mantén actualizados tus datos de contacto y experiencia.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700"><Link to="/profile">Ver mi perfil <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent></Card>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="w-full space-y-14 sm:space-y-20">
      <section aria-labelledby="home-title" className="relative isolate overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-white shadow-xl shadow-slate-900/10 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        <div aria-hidden="true" className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full border-[36px] border-red-600/20 sm:h-[26rem] sm:w-[26rem]" />
        <div aria-hidden="true" className="absolute -bottom-20 right-24 -z-10 h-52 w-52 rounded-full bg-red-600/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-2">
            <img src={logo} alt="" className="h-10 w-10 rounded-full object-contain" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-300 sm:text-sm">Entrena con propósito</span>
          </div>
          <h1 id="home-title" className="mb-5 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Tu fuerza. <span className="text-red-500">Tu ritmo.</span> Tu mejor versión.
          </h1>
          <p className="mb-8 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">{description}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="min-h-11 bg-red-600 px-5 text-white hover:bg-red-700">
              <Link to="/services">Ver Servicios <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
            </Button>
            {isTrainer && <>
              <Button asChild variant="outline" size="lg" className="min-h-11 border-slate-500 bg-slate-900/40 text-white hover:bg-slate-800 hover:text-white"><Link to="/appointments"><CalendarDays aria-hidden="true" className="h-4 w-4" />Mis Citas</Link></Button>
              <Button asChild variant="ghost" size="lg" className="min-h-11 text-white hover:bg-slate-800 hover:text-white"><Link to="/schedule-agenda">Mi Agenda</Link></Button>
            </>}
            {isClient && <Button asChild variant="outline" size="lg" className="min-h-11 border-slate-500 bg-slate-900/40 text-white hover:bg-slate-800 hover:text-white"><Link to="/appointments"><CalendarDays aria-hidden="true" className="h-4 w-4" />Agendar Cita</Link></Button>}
            {isAdmin && <>
              <Button asChild variant="outline" size="lg" className="min-h-11 border-slate-500 bg-slate-900/40 text-white hover:bg-slate-800 hover:text-white"><Link to="/appointments">Gestionar Citas</Link></Button>
              <Button asChild variant="ghost" size="lg" className="min-h-11 text-white hover:bg-slate-800 hover:text-white"><Link to="/schedule-agenda">Agenda General</Link></Button>
            </>}
            {!isAuthenticated && <>
              <Button asChild variant="outline" size="lg" className="min-h-11 border-slate-500 bg-slate-900/40 text-white hover:bg-slate-800 hover:text-white"><Link to="/login">Iniciar Sesión</Link></Button>
              <Button asChild variant="ghost" size="lg" className="min-h-11 text-white hover:bg-slate-800 hover:text-white"><Link to="/register">Registrarse</Link></Button>
            </>}
          </div>
        </div>
      </section>

      <section aria-labelledby="services-title" className="space-y-7">
        <div className="max-w-2xl">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-700">Entrenamiento a tu medida</p>
          <h2 id="services-title" className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Servicios principales</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">Encuentra el acompañamiento y los recursos para alcanzar tus objetivos.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg">
            <CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Dumbbell aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Servicios de entrenamiento</CardTitle></CardHeader>
            <CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Consulta los paquetes de entrenamiento, costos y duración de cada sesión.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/services">Explorar catálogo <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent>
          </Card>
          <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg">
            <CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><PlusCircle aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Servicios adicionales</CardTitle></CardHeader>
            <CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Evaluación física, planes nutricionales y seguimiento de progreso.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/extras">Ver adicionales <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent>
          </Card>
          <Card className="group flex flex-col justify-between border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg">
            <CardHeader><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"><Users aria-hidden="true" className="h-6 w-6" /></div><CardTitle className="text-xl">Entrenadores destacados</CardTitle></CardHeader>
            <CardContent className="space-y-4"><p className="text-sm leading-relaxed text-slate-600">Especialistas calificados con horarios y agendas coordinadas.</p><Button asChild variant="link" className="h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/employees">Conocer equipo <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></CardContent>
          </Card>
        </div>
      </section>

      <section aria-labelledby="extras-title" className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div><p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-700">Más para tu progreso</p><h2 id="extras-title" className="text-3xl font-extrabold tracking-tight text-slate-900">Servicios adicionales</h2><p className="mt-3 leading-relaxed text-slate-600">Complementa tu entrenamiento con atención y seguimiento pensados para ti.</p><Button asChild className="mt-6 min-h-11 bg-red-600 text-white hover:bg-red-700"><Link to="/extras">Descubrir adicionales <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></div>
        <div className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl bg-slate-50 p-5"><div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white text-red-700 shadow-sm"><CheckCircle2 aria-hidden="true" className="h-5 w-5" /></div><h3 className="font-bold text-slate-900">Evaluación física</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">Conoce tu punto de partida y monitorea tus avances.</p></div><div className="rounded-2xl bg-slate-50 p-5"><div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white text-red-700 shadow-sm"><Dumbbell aria-hidden="true" className="h-5 w-5" /></div><h3 className="font-bold text-slate-900">Plan nutricional</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">Acompaña cada sesión con hábitos alineados a tus metas.</p></div></div>
      </section>

      <section aria-labelledby="how-title" className="space-y-7">
        <div className="max-w-2xl"><p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-700">Simple y directo</p><h2 id="how-title" className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">¿Cómo funciona?</h2><p className="mt-3 text-base leading-relaxed text-slate-600">Empieza a entrenar con KRONOS GYM en tres pasos.</p></div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"><Card className="border-slate-200 shadow-sm"><CardHeader><span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">01</span><CardTitle className="text-lg">Explora los servicios</CardTitle></CardHeader><CardContent><p className="text-sm leading-relaxed text-slate-600">Compara las opciones de entrenamiento y elige la que se adapte a tus objetivos.</p></CardContent></Card><Card className="border-slate-200 shadow-sm"><CardHeader><span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">02</span><CardTitle className="text-lg">Elige tu entrenador</CardTitle></CardHeader><CardContent><p className="text-sm leading-relaxed text-slate-600">Conoce al equipo y encuentra el acompañamiento ideal para tu rutina.</p></CardContent></Card><Card className="border-slate-200 shadow-sm"><CardHeader><span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">03</span><CardTitle className="text-lg">Reserva tu cita</CardTitle></CardHeader><CardContent><p className="text-sm leading-relaxed text-slate-600">Inicia sesión para gestionar tus citas y organizar tus sesiones.</p></CardContent></Card></div>
      </section>

      <section aria-label="Entrenadores y reservas" className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden border-slate-200 shadow-sm"><div className="grid h-full sm:grid-cols-[0.85fr_1.15fr]"><div className="flex min-h-52 items-center justify-center bg-slate-900 p-6"><img src={logo} alt="Logo KRONOS GYM" className="max-h-48 w-full max-w-52 object-contain" /></div><div className="flex flex-col justify-center p-6 sm:p-8"><p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-700">Un equipo que te impulsa</p><h2 className="text-2xl font-extrabold text-slate-900">Entrenadores destacados</h2><p className="mt-3 text-sm leading-relaxed text-slate-600">Conoce a especialistas calificados, sus horarios y las disciplinas que ofrecen.</p><Button asChild variant="link" className="mt-3 h-auto min-h-10 justify-start px-0 text-red-700 hover:text-red-800"><Link to="/employees">Conocer entrenadores <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button></div></div></Card>
        <Card className="flex flex-col justify-center border-slate-200 bg-red-50/70 p-6 shadow-sm sm:p-8"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-red-700 shadow-sm"><Clock3 aria-hidden="true" className="h-5 w-5" /></div><h2 className="text-2xl font-extrabold text-slate-900">Da el siguiente paso</h2><p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-700">Organiza tus sesiones y mantén tus metas en movimiento con KRONOS GYM.</p><div className="mt-6 flex flex-wrap gap-3">{!isAuthenticated ? <><Button asChild className="min-h-11 bg-red-600 text-white hover:bg-red-700"><Link to="/login">Iniciar sesión</Link></Button><Button asChild variant="outline" className="min-h-11 border-slate-300 bg-white text-slate-900 hover:bg-slate-100"><Link to="/register">Registrarse</Link></Button></> : <Button asChild className="min-h-11 bg-red-600 text-white hover:bg-red-700"><Link to="/appointments">Ver citas</Link></Button>}</div></Card>
      </section>
      <p className="sr-only"><ShieldCheck aria-hidden="true" /> Reserva segura en KRONOS GYM.</p>
    </div>
  );
}

export default Home;
