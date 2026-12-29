# Figures 2 and 3. Needs two_observers_run.rds (written by rtc_two_observers.R) and the runs of sim/runs.sh
sims <- readRDS("../film/two_observers_run.rds"); cA <- "#B9771A"; cB <- "#2F5B93"; ink <- "#20283A"
turns <- function(s, hi=.6, lo=.35) { up<-FALSE; on<-c();off<-c()
  for(i in seq_along(s$q_all)) if(!up && s$q_all[i]>hi){up<-TRUE;on<-c(on,s$tt[i])} else if(up&&s$q_all[i]<lo){up<-FALSE;off<-c(off,s$tt[i])}
  list(on=on-.5,off=off-.5) }
W <- lapply(sims, turns)
op <- function(f,w,h) png(f, w, h, units="in", res=300, family="Helvetica", pointsize=9)
pn <- function(l) mtext(l, side=3, line=.6, adj=0, font=2, cex=.85)
op("Figure_2.png", 7, 5.4); layout(matrix(c(1,1,2,3),2,byrow=TRUE), heights=c(1,1.15)); par(mar=c(3.6,3.8,2,1), mgp=c(2.2,.6,0), las=1, col.axis=ink, col.lab=ink, bty="l", tcl=-.25)
a <- 8; e <- 8.5; plot(NA, xlim=c(a,e), ylim=c(0,2.25), xlab="Clock time (s)", ylab="Coherence q", yaxt="n", xaxs="i"); axis(2, c(0,.5,1,1.2,1.7,2.2), c(0,.5,1,0,.5,1))
for (i in 1:2) { o <- W[[i]]$off; b <- (2-i)*1.2; k <- which(o>a-.2 & o<e+.2); for (n in k[k%%2==0]) rect(max(o[n-1],a), b, min(o[n],e), b+1, col=adjustcolor(c(cA,cB)[i],.16), border=NA)
  s <- sims[[i]]; j <- which(s$tt-.5>=a & s$tt-.5<=e); j <- j[seq(1,length(j),5)]; lines(s$tt[j]-.5, b+s$q_all[j], col=c(cA,cB)[i], lwd=1.5); text(a+.004, b+1.06, c("Observer A","Observer B")[i], adj=0, col=c(cA,cB)[i], font=2, xpd=NA) }; pn("A")
N <- function(i,t) findInterval(t, W[[i]]$off)
plot(NA, xlim=c(0,20), ylim=c(0,340), xlab="Clock time (s)", ylab="Percepts", xaxs="i", yaxs="i"); for (i in 1:2) lines(W[[i]]$off, seq_along(W[[i]]$off), col=c(cA,cB)[i], lwd=2.4, xpd=NA)
segments(10,N(2,10),10,N(1,10),lty=2,col=ink); segments(W$A$off[100],100,W$B$off[100],100,lty=2,col=ink); points(c(10,10,W$A$off[100],W$B$off[100]),c(N(1,10),N(2,10),100,100),pch=19,cex=.9,col=c(cA,cB,cA,cB))
text(10.3,142,"same clock time",adj=0,cex=.88); text(6.6,89,"same number",adj=0,cex=.88); text(14.5,262,"A",col=cA,font=2,cex=1.1); text(17.5,132,"B",col=cB,font=2,cex=1.1); pn("B")
x <- read.table("../sim/runs/A_tired.1.txt",comment.char="#")$V2-.5
plot(NA, xlim=c(0,20), ylim=c(0,340), xlab="Clock time (s)", ylab="Percepts", xaxs="i", yaxs="i"); lines(W$A$off,seq_along(W$A$off),lty=3,col=cA,lwd=1.6); lines(x,seq_along(x),col=cA,lwd=2.4); text(13.4,166,"163 + 84",adj=0,cex=.9); text(10.3,144,"tired",adj=0,cex=.9); pn("C"); invisible(dev.off())
op("Figure_3.png", 7, 2.9); layout(matrix(1:2,1), widths=c(1.15,1)); par(mar=c(3.4,3.9,2,.8), mgp=c(2.3,.6,0), las=1, col.axis=ink, col.lab=ink, bty="l", tcl=-.25)
M <- rbind(c(1.947,.514),c(2.385,.629),c(3.893,1.028),c(8.582,2.233)); k <- c(1,1.2247,2,4.3589); L <- log(M)
plot(NA, xlim=c(.5,4.5), ylim=c(-.9,2.4), xaxt="n", xlab="Relative velocity (parts of c)", ylab="Logarithm of the count ratio"); axis(1,1:4,c("0","0.2","0.6","0.9")); abline(h=0,col="grey70")
for (i in 1:4) { rect(i-.3,0,i-.03,L[i,1],col=cA,border=NA); rect(i+.03,0,i+.3,L[i,2],col=cB,border=NA); segments(i-.36,log(k[i]),i+.36,log(k[i]),lty=3,col=ink); points(i,log(k[i]),pch=23,bg="white",col=ink,cex=1.3) }
legend("topleft",c("A counts B","B counts A","ln k (shared)"),pch=c(15,15,23),col=c(cA,cB,ink),pt.bg="white",bty="n",cex=.82); pn("A")
par(mar=c(3.4,3.4,2,3.6)); age <- rbind(c(60,75),c(60,75)); pc <- rbind(c(978,1223),c(978,628)); plot(NA,xlim=c(.4,4.6),ylim=c(0,1300),xaxt="n",yaxt="n",xlab="",ylab=""); axis(2,seq(0,80,20)*15,seq(0,80,20)); axis(4,c(0,400,800,1200)); mtext("Age (s)",2,2.1,las=0,cex=.8); mtext("Percepts lived",4,2.4,las=0,cex=.8)
for (g in 1:2) for (w in 1:2) { x0 <- (g-1)*2+w; rect(x0-.32,0,x0-.02,age[g,w]*15,col="grey72",border=NA); rect(x0+.02,0,x0+.32,pc[g,w],col=list(c(cA,cA),c(cA,cB))[[g]][w],border=NA) }
axis(1,1:4,rep(c("traveler","home"),2),tick=FALSE,line=-.6,cex.axis=.82); mtext(c("both thin percepts","A travels, B at home"),1,1.7,at=c(1.5,3.5),cex=.75); abline(v=2.5,col="grey80"); pn("B"); invisible(dev.off())
