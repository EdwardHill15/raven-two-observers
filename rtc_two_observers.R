# =============================================================================
# One Raven, Two Observers
# From the thickness of percepts to the relativity of duration:
# a simulation in R with a 3D film
#
# Edward F. Hillenaar (2026). Third companion film to the thesis
# "The Resonating Self: A Vibrational-Temporal Ontology of Consciousness".
# Follows rtc_raven_mindspace.R and rtc_raven_memory.R.
#
# What it does
#   One raven flies from left to right for 20 seconds. Two observers stand side
#   by side and look at it. Each is a network of coupled oscillators of its own,
#   drawn along by the SAME field. They differ in one respect only: how fast a
#   pattern exhausts its support and recovers (T1, T2). From this follows a
#   difference in the thickness of their percepts (the psychophysical time
#   quantum), and so in the number of percepts that one and the same flight is
#   for them. The number is not put in. It is counted afterwards.
#
#   Section 6 puts these counts into the Lorentz transformation:
#      T_B = lambda gamma (T_A - beta X_A),  X_B = lambda gamma (X_A - beta T_A)
#   with lambda = rho_B / rho_A, the ratio of percepts per second.
#
# How to use
#   Keep the folder raven_viewer next to this script. In RStudio: Source.
#   Computing takes some minutes. The film opens in your browser as
#   rtc_two_observers.html. It needs no internet.
#   Requirements: R (>= 4.1) and the package jsonlite.
#
# The equations are those of The Flight of the Raven (time in units of 1/gamma)
#   d theta_i = w_i + e A (1-a) sin(xi_s - theta_i)                  outer
#               + Kc k (1-a)(1+b q^2) q sin(psi + xi_g - theta_i)    inner
#               + noise
#   d a       = q^2 (1-a)/T1 - a/T2
#   d xi_g    = eta |Z_g| (arg Z_g - psi - xi_g)
#
# What is not claimed
#   No parameter was estimated from data. T1 and T2 were chosen by hand so that
#   the percepts would be about 60 and 120 ms thick; unit_ms is a calibration.
#   That a turn IS an experience is the identity thesis, which no simulation can
#   show. That a flight of more percepts is lived as slower is a hypothesis. The
#   film can lay two experiences side by side. Nobody in the model can.
# =============================================================================

LANG <- "en"     # language in which the film starts: "en" or "nl"
OUT  <- "rtc_two_observers.html"

# -----------------------------------------------------------------------------
# 1. Parameters (illustrative, not estimated from data)
# -----------------------------------------------------------------------------
P <- list(
  T_end = 21, t_enter = 0.5, t_leave = 20.5,   # clock seconds; 20 s of flight
  unit_ms = 4, dt = 0.04, n_osc = 80, gamma = 1, k0 = 0.70, g_field = 1.30,
  e = 0.45, b = 8, noise = 0.02, eta = 4,
  flap_hz = 3.2,     # wing beats per second in the field
  fps = 120)         # stored states per clock second
OBSERVERS <- list(
  A = list(seed = 42, T1 = 1.5, T2 = 24),      # thin percepts
  B = list(seed = 43, T1 = 5.0, T2 = 65))      # thick percepts

# -----------------------------------------------------------------------------
# 2. The field: one flight, enfolded as phases. The same for both observers.
#    33 numbers: position (3) and ten unit directions (body axis, tail, and for
#    each side the lateral axis, upper arm, forearm and hand)
# -----------------------------------------------------------------------------
raven_pose <- function(t) {
  ph <- 2*pi*P$flap_hz*t
  a1 <- 0.12+0.62*sin(ph); a2 <- a1+0.42*sin(ph-0.9); a3 <- a2+0.38*sin(ph-1.5)
  fold <- 0.22*max(0,cos(ph))
  st <- function(s,ang,sw) c(sw, sin(ang)*sqrt(1-sw^2), s*cos(ang)*sqrt(1-sw^2))
  wing <- function(s) c(st(s,a1,.22+.3*fold), st(s,a2,.05-.5*fold), st(s,a3,-.42-.3*fold))
  c(-7+14*(t-P$t_enter)/(P$t_leave-P$t_enter), 0, 0,     # horizontal, left to right
    1,.04,0, -1,-.03,0, 0,0,-1, wing(-1), 0,0,1, wing(1))
}
scale_c <- c(rep(7.5,3), rep(1.1,30))
code  <- function(x) 1.25*x/scale_c
decode<- function(f) f*scale_c/1.25
env <- function(t) { s<-function(x) 1/(1+exp(-x)); s((t-P$t_enter)/.01)*s((P$t_leave-t)/.01) }
area_coord <- c(rep(0,6), rep(1:3,each=6), rep(4:33,each=2))   # which coordinate each area carries; 0 = reference
# -----------------------------------------------------------------------------
# 3. The connectome: outer and inner resonance, exhaustion, self-support
# -----------------------------------------------------------------------------
simulate <- function(P, field_on=TRUE) {
  set.seed(P$seed); A <- length(area_coord); n <- P$n_osc; N <- A*n
  g <- rep(1:A, each=n)
  om <- unlist(lapply(1:A, function(i) sample(P$gamma*tan(pi*((1:n-.5)/n-.5)))))
  om <- pmax(-25,pmin(25,om))
  th <- runif(N,-pi,pi); xi_in <- runif(A,-1,1); a <- 0
  steps <- round(P$T_end*1000/P$unit_ms/P$dt); every <- 1000/P$fps/P$unit_ms/P$dt
  fr <- unique(round(seq(1,steps,by=every))); isf <- logical(steps); isf[fr] <- TRUE
  o <- list(t=fr*P$dt*P$unit_ms/1000); nf <- length(fr)
  q_all <- numeric(steps); kap_all <- numeric(steps); a_all <- numeric(steps)
  Zr <- matrix(0,nf,A); Zi <- Zr; Xs <- Zr; Ph <- matrix(0,nf,A*6); sel <- as.vector(outer(seq(3,n,length.out=6)%/%1,(0:(A-1))*n,"+"))
  xi_s <- rep(0,A); j <- 0; Kc <- 2*P$gamma; sq <- sqrt(2*P$noise*P$dt)
  for (i in 1:steps) {
    t <- i*P$dt*P$unit_ms/1000; amp <- if (field_on) env(t) else 0
    if (i%%5==1) xi_s <- c(0,code(raven_pose(t)))[area_coord+1]
    cs <- cos(th); sn <- sin(th)
    zr <- .colMeans(cs,n,A); zi <- .colMeans(sn,n,A)
    c1 <- cos(xi_in); s1 <- sin(xi_in)
    ar <- zr*c1+zi*s1; ai <- zi*c1-zr*s1             # Z_g exp(-i xi_g)
    mr <- mean(ar); mi <- mean(ai); q <- sqrt(mr^2+mi^2); psi <- atan2(mi,mr)
    k <- P$k0+P$g_field*amp; kap <- k*(1-a)
    inner <- Kc*kap*(1+P$b*q^2)*q
    fr_ <- inner*cos(psi+xi_in); fi_ <- inner*sin(psi+xi_in)
    ed <- P$e*amp*(1-a); or <- ed*cos(xi_s); oi <- ed*sin(xi_s)
    Fr <- rep(fr_+or,each=n); Fi <- rep(fi_+oi,each=n)
    th <- th + P$dt*(om + Fi*cs-Fr*sn) + sq*rnorm(N)
    d <- atan2(ai*cos(psi)-ar*sin(psi), ar*cos(psi)+ai*sin(psi))
    xi_in <- xi_in + P$dt*P$eta*sqrt(zr^2+zi^2)*d
    a <- a + P$dt*(q^2*(1-a)/P$T1 - a/P$T2)
    q_all[i] <- q; kap_all[i] <- kap; a_all[i] <- a
    if (isf[i]) { j <- j+1; Zr[j,] <- zr; Zi[j,] <- zi; Xs[j,] <- xi_s; Ph[j,] <- th[sel] }
  }
  c(o, list(q=q_all[fr],kap=kap_all[fr],a=a_all[fr],Z=matrix(complex(real=Zr,imaginary=Zi),nf,A),
    xi_s=Xs, ph=Ph, q_all=q_all, tt=(1:steps)*P$dt*P$unit_ms/1000, amp=if(field_on) env(o$t) else 0*o$t))
}
turns <- function(s, hi=.6, lo=.35) { up<-FALSE; on<-c();off<-c()
  for(i in seq_along(s$q_all)) if(!up && s$q_all[i]>hi){up<-TRUE;on<-c(on,s$tt[i])} else if(up&&s$q_all[i]<lo){up<-FALSE;off<-c(off,s$tt[i])}
  list(on=on[seq_along(off)],off=off) }
decode_all <- function(s) { u <- s$Z; ref <- rowMeans(u[,area_coord==0]); ref <- ref/Mod(ref)
  f <- sapply(1:33, function(k) Arg(rowMeans(u[,area_coord==k,drop=FALSE])*Conj(ref))); t(t(f)*scale_c/1.25) }
truth <- function(s) { f <- sapply(1:33,function(k) s$xi_s[,match(k,area_coord)]); t(t(f)*scale_c/1.25) }
# -----------------------------------------------------------------------------
# 4. The skeleton: directions come from the phases, bone lengths are fixed
# -----------------------------------------------------------------------------
articulate <- function(x) { nz <- function(v) v/sqrt(sum(v^2)+1e-12); d <- matrix(x,3); o <- d
  f <- nz(nz(d[,2])-nz(d[,3])); o[,2] <- .66*f; o[,3] <- -.72*f
  r <- d[,8]-d[,4]; r <- nz(r-sum(r*f)*f); u <- c(r[2]*f[3]-r[3]*f[2], r[3]*f[1]-r[1]*f[3], r[1]*f[2]-r[2]*f[1])
  L <- c(.34,.40,.62)
  for (w in list(c(4,-1),c(8,1))) { b <- w[1]; o[,b] <- .10*f+.04*u+.09*w[2]*r
    for(i in 1:3) o[,b+i] <- o[,b+i-1]+L[i]*nz(d[,b+i]) }
  as.vector(o) }

# Between two held patterns no posture is specified. For the drawing a smooth
# curve is laid through the postures that were held.
filled <- function(s, t_out) { d <- decode_all(s); h <- which(s$q>.6 & s$t>P$t_enter+.05 & s$t<P$t_leave)
  tc <- pmin(pmax(t_out, s$t[h[2]]), s$t[h[length(h)-1]])       # nothing is held before the first and after the last percept
  x <- sapply(1:33, function(k) predict(smooth.spline(s$t[h], d[h,k], spar = .12, all.knots = TRUE), tc)$y)
  x[,1:3] <- t(sapply(t_out, raven_pose))[,1:3]          # the path is drawn as it is in the field; the posture is read from the phases
  t(apply(x, 1, articulate)) }

# -----------------------------------------------------------------------------
# 5. Counting percepts
# -----------------------------------------------------------------------------
summarise <- function(s, name) { w <- turns(s); th <- diff(w$off)*1000; f <- P$t_leave-P$t_enter
  held <- s$q>.6; d <- decode_all(s)[held,4:33]; tr <- truth(s)[held,4:33]
  data.frame(observer=name, percepts=length(w$off), per_second=round(length(w$off)/f,2), thickness_ms=round(mean(th),1), sd_ms=round(sd(th),1),
    held_ms=round(mean(w$off-w$on)*1000,1), beats_per_percept=round(mean(th)/1000*P$flap_hz,2), posture_r=round(cor(as.vector(d),as.vector(tr)),2)) }

# -----------------------------------------------------------------------------
# 6. The Lorentz transformation with percepts instead of seconds
#    on1, on2: moments (own clock, s) at which the percepts of A and B were let go
# -----------------------------------------------------------------------------
lorentz <- function(T, X, beta, lambda) { g <- 1/sqrt(1-beta^2); list(T = lambda*g*(T-beta*X), X = lambda*g*(X-beta*T)) }
compare <- function(offA, offB, beta, S = 20) {   # each sends a signal at every percept; both start together, S seconds each
  k <- sqrt((1+beta)/(1-beta)); nA <- sum(offA<=S); nB <- sum(offB<=S)
  Dab <- nA/sum(k*offB<=S); Dba <- nB/sum(k*offA<=S)
  data.frame(beta=beta, k=k, D_AB=Dab, D_BA=Dba, k_found=sqrt(Dab*Dba), lambda_found=sqrt(Dba/Dab), lambda=nB/nA) }

# -----------------------------------------------------------------------------
# 7. Export: data and viewer in one HTML file
# -----------------------------------------------------------------------------
export_film <- function(sims, file, lang="en") {
  b64 <- function(x) gsub("\n","",jsonlite::base64_enc(x)); t_out <- seq(P$t_enter,P$t_leave,by=1/60)
  ob <- lapply(sims, function(s) { w <- turns(s); i <- s$t>=P$t_enter & s$t<=P$t_leave
    list(off=round(w$off-P$t_enter,4), on=round(w$on-P$t_enter,4), thickness=mean(diff(w$off))*1000,
      q=b64(as.raw(floor(pmin(s$q[i],1)*255))),
      pose=b64(writeBin(as.integer(pmax(-32000,pmin(32000,round(as.vector(t(filled(s,t_out)))*1000)))),raw(),size=2))) })
  d <- list(T=P$t_leave-P$t_enter, pose_fps=60, q_fps=P$fps, flap=P$flap_hz, obs=ob, lang=lang)
  rd <- function(f) readChar(f <- file.path(HERE,f),file.info(f)$size,useBytes=TRUE)
  h <- rd("raven_viewer/template.html"); put <- function(h,k,v){p<-regexpr(k,h,fixed=TRUE,useBytes=TRUE);paste0(substring(h,1,p-1),v,substring(h,p+nchar(k)))}
  h <- put(h,"/*RTC_DATA*/",jsonlite::toJSON(d,auto_unbox=TRUE,digits=6)); h <- put(h,"/*RTC_VIEWER*/",rd("raven_viewer/viewer.min.js")); writeLines(h,file,useBytes=TRUE) }

# -----------------------------------------------------------------------------
# 8. Run
# -----------------------------------------------------------------------------
HERE <- local({ f <- NULL
  for (i in seq_len(sys.nframe())) if (!is.null(sys.frame(i)$ofile)) f <- sys.frame(i)$ofile
  a <- sub("^--file=", "", grep("^--file=", commandArgs(FALSE), value = TRUE))
  if (is.null(f) && length(a)) f <- a[1]
  if (is.null(f)) getwd() else dirname(normalizePath(f)) })
if (!requireNamespace("jsonlite", quietly = TRUE)) stop("Run install.packages('jsonlite') first.")
if (!file.exists(file.path(HERE, "raven_viewer", "template.html"))) stop("Folder 'raven_viewer' not found next to the script. Looked in: ", HERE)
CACHE <- file.path(HERE, "two_observers_run.rds")   # delete this file to compute again
if (file.exists(CACHE)) sims <- readRDS(CACHE) else {
  sims <- lapply(names(OBSERVERS), function(n) { cat("Observer", n, "looks at the raven (a few minutes)...\n"); simulate(modifyList(P, OBSERVERS[[n]])) })
  names(sims) <- names(OBSERVERS); saveRDS(sims, CACHE) }
print(do.call(rbind, Map(summarise, sims, names(sims))), row.names = FALSE)
off <- lapply(sims, function(s) turns(s)$off - P$t_enter); lam <- length(off$B)/length(off$A)
cat("\nAt rest relative to one another (beta = 0):  T_B =", round(lam,3), "* T_A   and   T_A =", round(1/lam,3), "* T_B\n")
cat("Counts of each other's percepts, sent as signals while moving apart:\n")
print(round(do.call(rbind, lapply(c(0,.2,.6,.9), function(b) compare(off$A, off$B, b))), 3), row.names = FALSE)
x <- lorentz(100, 30, .6, lam); y <- lorentz(x$T, x$X, -.6, 1/lam)
cat("There and back (beta = .6): (100, 30) -> (", round(x$T,2), ",", round(x$X,2), ") -> (", round(y$T,2), ",", round(y$X,2), ")\n")
export_film(sims, file.path(HERE, OUT), LANG)
cat("Film written:", file.path(HERE, OUT), "\n")
if (interactive()) browseURL(file.path(HERE, OUT))
