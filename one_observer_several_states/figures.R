# Figures 1 and 2. Needs runs.csv (runs.sh) and three traces:
# TRACE=tr_ord.txt ./grain 5 65 .7 1.3 1; TRACE=tr_t2.txt ./grain 2.5 32.5 .7 1.3 1; DRIVE=0 TRACE=tr_free.txt ./grain 5 65 .7 1.3 1
co <- "#2F5B93"; ct <- "#B9771A"; cf <- "#8A3B5C"; ink <- "#20283A"
op <- function(f,w,h) png(f, w, h, units="in", res=300, family="Helvetica", pointsize=9)
sty <- function(...) par(mgp=c(2.3,.6,0), las=1, col.axis=ink, col.lab=ink, bty="l", tcl=-.25, ...)
op("Figure_1.png", 6.5, 5.4); par(mfrow=c(3,1)); sty(mar=c(3.2,3.8,2,.6), cex=.85)
P <- list(c("tr_ord.txt","A  Ordinary: bound to the field"),c("tr_t2.txt","B  Tempo doubled: finer grain, still bound"),c("tr_free.txt","C  No steering by the field: percepts without the bird"))
k <- c(co,ct,cf); R <- lapply(P, function(p) read.table(p[1])); L <- range(sapply(R, function(d) { s<-d$V1-.5; range(d$V3[s>=8&s<=9.25&d$V2>.6]) })) ; L <- range(L,-1.2,1.2)
for (i in 1:3) { d <- R[[i]]; t <- d$V1-.5; w <- t>=8&t<=9.25
  plot(t[w], d$V4[w], type="l", col="grey55", lwd=1.4, lty=2, ylim=L, xaxs="i", xlab=if(i==3)"Clock time (s)" else "", ylab="Wing angle (phase)")
  h <- d$V2>.6; g <- cumsum(c(TRUE,diff(h)!=0)); for (j in unique(g[h&w])) { m <- g==j&w; lines(t[m], d$V3[m], col=k[i], lwd=3.2) }
  mtext(P[[i]][2], side=3, line=.5, adj=0, font=2, cex=.85) }
invisible(dev.off())
r <- read.csv("runs.csv"); a <- aggregate(cbind(thickness,posture_r,percepts,held)~condition+tempo+coupling+drive, r, mean)
op("Figure_2.png", 6.5, 3.3); layout(matrix(1:2,1), widths=c(1.25,1)); sty(mar=c(3.6,3.8,2,.6))
plot(NA, xlim=c(65,215), ylim=c(-.05,1.05), xlab="Thickness of a percept (ms)", ylab="Binding r")
x <- a[a$drive==.45&a$coupling==2&a$condition!="switch",]; x <- x[order(x$tempo),]; lines(x$thickness,x$posture_r,col=ct,lwd=1.5); points(x$thickness,x$posture_r,pch=19,col=ct)
y <- a[a$tempo==1&a$coupling==2&a$condition!="switch",]; y <- y[order(y$drive),]; lines(y$thickness,y$posture_r,col=cf,lwd=1.5); points(y$thickness,y$posture_r,pch=17,col=cf)
z <- a[a$condition=="free_tempo2",]; points(z$thickness,z$posture_r,pch=2,col=cf,lwd=1.4); points(119.4,.904,pch=21,bg="white",col=ink,cex=1.7,lwd=1.6)
text(66,1.01,"tempo changed",col=ct,adj=0,cex=.88); text(183,.60,"steering\nweakened",col=cf,adj=0,cex=.88); text(119.4,.79,"ordinary",col=ink,cex=.88); text(131,.1,"no steering,\ntempo doubled",col=cf,cex=.82); mtext("A",side=3,line=.6,adj=0,font=2)
g <- a[a$drive==.45&a$tempo==1&a$condition!="switch",]; g <- g[order(g$coupling),]; s <- g[g$coupling<2.35,]
plot(s$coupling, s$thickness, type="o", pch=19, col=co, lwd=1.5, xlim=c(1.25,2.55), ylim=c(110,150), xlab="Peak coupling", ylab="Thickness of a percept (ms)"); rect(2.35,110,2.6,150,col="grey92",border=NA); text(2.45,130,"pattern no longer let go",srt=90,cex=.82,col=ink); points(2,119.4,pch=21,bg="white",col=ink,cex=1.7,lwd=1.6); mtext("B",side=3,line=.6,adj=0,font=2); box(bty="l")
invisible(dev.off())
