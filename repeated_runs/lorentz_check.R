# The transformation factor found from mutual counting, over the 40 repeated runs.
# Run after runs.sh. Each observer sends a signal at every percept; both start together.
rd <- function(n, s) { x <- read.table(file.path("runs", sprintf("%s.%d.txt", n, s)), comment.char = "#"); x$V2 - .5 }
S <- 20; out <- NULL
for (pair in list(c("A","B"), c("A","A_same"))) for (beta in c(0,.2,.6,.9)) for (s in 1:40) {
  a <- rd(pair[1], s); b <- rd(pair[2], if (pair[2]=="A_same") s+100 else s); k <- sqrt((1+beta)/(1-beta))
  Dab <- sum(a<=S)/sum(k*b<=S); Dba <- sum(b<=S)/sum(k*a<=S)
  out <- rbind(out, data.frame(pair=paste(pair,collapse="-"), beta, k, gamma=1/sqrt(1-beta^2), D_AB=Dab, D_BA=Dba, prod=Dab*Dba, k2=k^2, k_found=sqrt(Dab*Dba), lam_found=sqrt(Dba/Dab), lam=sum(b<=S)/sum(a<=S))) }
print(aggregate(. ~ beta + pair, out, function(x) round(mean(x),3)), row.names=FALSE)
print(aggregate(cbind(k_found,lam_found) ~ beta + pair, out, function(x) round(sd(x),4)), row.names=FALSE)
# twins: v = 0.6 c, 60 s for the traveller, 75 s at home; rates from the runs
r <- sapply(c(A="A",B="B"), function(n) mean(sapply(1:40, function(s) sum(rd(n,s)<=S)))/S); print(r)
cat("traveller A, home B:", 60*r["A"], 75*r["B"], " traveller B, home A:", 60*r["B"], 75*r["A"], " both A:", 60*r["A"], 75*r["A"], "\n")
lam <- r["B"]/r["A"]; cat("lambda", lam, "1/lambda", 1/lam, " misread as velocity: k", 1/lam, "beta", (1/lam^2-1)/(1/lam^2+1), "gamma", (1/lam+lam)/2, "\n")
# state change half way: percepts before and after 10 s
x <- t(sapply(1:40, function(s) { a <- rd("A_tired", s); c(sum(a<=10), sum(a>10&a<=20)) })); print(colMeans(x))
